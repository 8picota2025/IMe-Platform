CREATE OR REPLACE FUNCTION public.ingest_whatsapp_event(p_event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sender text := p_event->>'sender_id';
  v_route text;
  v_phone text := p_event->>'phone';
  v_bsuid text := p_event->>'bsuid';
  v_reason text := p_event->>'drop_reason';
  v_status text;
  v_echo boolean := p_event->>'kind' = 'echo';
  v_action text := p_event->>'echo_action';
  v_body text := p_event->>'body';
  v_token text := lower(regexp_replace(split_part(btrim(coalesce(v_body, '')), ' ', 1), '[.,;:!?…]+$', ''));
  v_template text := nullif(btrim(coalesce(p_event->>'template_name', '')), '');
  v_command boolean := v_token IN ('#pausa', '/pausa', '#pause', '#parar', '#continua', '#activa');
  v_owner boolean := coalesce(p_event->>'owner_echo', '') IN ('true', 't', '1');
  v_outbound_body text;
  v_origin text;
  v_was_paused boolean := false;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('whatsapp_ingest', 0));
  IF v_token IN ('#pausa', '/pausa', '#pause', '#parar') THEN
    v_action := 'pause';
  ELSIF v_token IN ('#continua', '#activa') THEN
    v_action := 'resume';
  END IF;
  -- t_ec343686: solo el eco del dueño (WhatsApp Business) es comando administrativo.
  -- Un eco no-dueño es toma humana (pausa), nunca reanuda ni se registra como comando.
  IF v_echo AND NOT v_owner THEN
    v_command := false;
    v_action := 'pause';
  END IF;
  -- Un mensaje entrante de cliente nunca reanuda (#continua/#activa no es administrativo).
  IF NOT v_echo AND v_action = 'resume' THEN
    v_action := NULL;
  END IF;
  IF EXISTS (SELECT 1 FROM whatsapp_inbound_events WHERE wamid = p_event->>'wamid') THEN
    INSERT INTO whatsapp_drop_log (wamid, sender_id, drop_reason, raw)
    VALUES (p_event->>'wamid', v_sender, 'duplicate', p_event->'raw');
    RETURN jsonb_build_object('status', 'duplicate');
  END IF;
  SELECT r.sender_id INTO v_route
  FROM whatsapp_contact_routes r
  WHERE r.sender_id = v_sender
    OR (v_bsuid IS NOT NULL AND r.bsuid = v_bsuid)
    OR (v_phone IS NOT NULL AND r.phone = v_phone)
  ORDER BY (r.sender_id = v_sender) DESC, r.updated_at DESC
  LIMIT 1;
  v_route := coalesce(v_route, v_sender);
  INSERT INTO whatsapp_contact_routes (sender_id, phone, bsuid, username, profile_name)
  VALUES (v_route, v_phone, v_bsuid, p_event->>'username', p_event->>'profile_name')
  ON CONFLICT (sender_id) DO UPDATE
    SET phone = coalesce(EXCLUDED.phone, whatsapp_contact_routes.phone),
        bsuid = coalesce(EXCLUDED.bsuid, whatsapp_contact_routes.bsuid),
        username = coalesce(EXCLUDED.username, whatsapp_contact_routes.username),
        profile_name = coalesce(EXCLUDED.profile_name, whatsapp_contact_routes.profile_name),
        updated_at = now();
  IF v_echo THEN
    IF EXISTS (SELECT 1 FROM whatsapp_outbound_messages WHERE wamid = p_event->>'wamid') THEN
      v_reason := 'duplicate';
      v_status := 'echo';
    ELSIF v_template IS NOT NULL THEN
      INSERT INTO whatsapp_outbound_messages (
        to_wa, body, kind, wamid, phone_number_id, send_status, origin
      )
      VALUES (
        v_route, left(v_template, 4096), 'template', p_event->>'wamid',
        p_event->>'phone_number_id', 'sent', 'imeia'
      );
      v_status := 'echo';
      v_reason := NULL;
    ELSE
      v_outbound_body := CASE WHEN v_command THEN '[toma-humana]' ELSE left(coalesce(v_body, '[eco]'), 4096) END;
      v_origin := CASE WHEN v_owner OR v_command THEN 'owner_echo' ELSE 'external' END;
      SELECT EXISTS (
        SELECT 1 FROM whatsapp_contact_pauses p WHERE p.wa_id = v_route AND p.paused
      ) INTO v_was_paused;
      INSERT INTO whatsapp_contact_pauses (wa_id, paused, paused_at, resumed_at, updated_by, reason)
      VALUES (
        v_route,
        v_action IS DISTINCT FROM 'resume',
        CASE WHEN v_action IS DISTINCT FROM 'resume' THEN now() END,
        CASE WHEN v_action = 'resume' THEN now() END,
        p_event->>'wamid',
        'human_takeover'
      )
      ON CONFLICT (wa_id) DO UPDATE
        SET paused = EXCLUDED.paused,
            paused_at = coalesce(EXCLUDED.paused_at, whatsapp_contact_pauses.paused_at),
            resumed_at = CASE
              WHEN EXCLUDED.paused THEN whatsapp_contact_pauses.resumed_at
              ELSE coalesce(EXCLUDED.resumed_at, now())
            END,
            updated_by = EXCLUDED.updated_by,
            reason = EXCLUDED.reason;
      INSERT INTO whatsapp_outbound_messages (
        to_wa, body, kind, wamid, phone_number_id, send_status, origin
      )
      VALUES (
        v_route, v_outbound_body, 'other', p_event->>'wamid',
        p_event->>'phone_number_id', 'sent', v_origin
      );
      IF v_origin = 'external' AND v_was_paused THEN
        INSERT INTO whatsapp_watcher_flags (wa_id, wamid, reason)
        VALUES (v_route, p_event->>'wamid', 'paused_unmatched_outbound');
      END IF;
      v_status := 'echo';
      v_reason := 'human_takeover';
    END IF;
  ELSE
    -- Client inbound: honor #pausa/#continua in the chat body (staff OR client).
    IF v_action IN ('pause', 'resume') THEN
      INSERT INTO whatsapp_contact_pauses (wa_id, paused, paused_at, resumed_at, updated_by, reason)
      VALUES (
        v_route,
        v_action = 'pause',
        CASE WHEN v_action = 'pause' THEN now() END,
        CASE WHEN v_action = 'resume' THEN now() END,
        p_event->>'wamid',
        CASE WHEN v_action = 'pause' THEN 'client_or_staff_command' ELSE 'client_or_staff_command' END
      )
      ON CONFLICT (wa_id) DO UPDATE
        SET paused = EXCLUDED.paused,
            paused_at = CASE WHEN EXCLUDED.paused THEN coalesce(EXCLUDED.paused_at, now()) ELSE whatsapp_contact_pauses.paused_at END,
            resumed_at = CASE WHEN EXCLUDED.paused THEN whatsapp_contact_pauses.resumed_at ELSE coalesce(EXCLUDED.resumed_at, now()) END,
            updated_by = EXCLUDED.updated_by,
            reason = EXCLUDED.reason;
      v_status := CASE WHEN v_action = 'pause' THEN 'ignored' ELSE 'pending_agent' END;
      v_reason := CASE WHEN v_action = 'pause' THEN 'command_pause' ELSE NULL END;
    ELSE
      UPDATE whatsapp_typing_state
        SET typing_until = NULL, updated_at = now()
        WHERE sender_id = v_route OR sender_id = v_sender;
      v_reason := coalesce(v_reason, public.whatsapp_dispatch_drop_reason(v_route));
      v_status := CASE
        WHEN v_reason = 'paused' THEN 'human_paused'
        WHEN v_reason = 'rate_limited' THEN 'pending_agent'
        WHEN v_reason IS NOT NULL THEN 'ignored'
        ELSE 'pending_agent'
      END;
    END IF;
  END IF;
  INSERT INTO whatsapp_inbound_events (
    wamid, from_wa, sender_id, sender_type, username, profile_name, phone_number_id,
    kind, body, raw, status, drop_reason
  )
  VALUES (
    p_event->>'wamid', v_route, v_sender, p_event->>'sender_type', p_event->>'username',
    p_event->>'profile_name', p_event->>'phone_number_id', p_event->>'kind', v_body,
    p_event->'raw', v_status, v_reason
  );
  IF v_reason IS NOT NULL THEN
    INSERT INTO whatsapp_drop_log (wamid, sender_id, drop_reason, raw)
    VALUES (p_event->>'wamid', v_sender, v_reason, p_event->'raw');
  END IF;
  RETURN jsonb_build_object(
    'status', CASE WHEN v_reason = 'duplicate' THEN 'duplicate' ELSE v_status END,
    'from_wa', v_route,
    'paused_action', v_action
  );
END $$;

-- Barrera final de envío: se llama justo antes del POST a Graph. Toma el mismo lock
-- que ingest_whatsapp_event: una pausa confirmada antes de este punto siempre bloquea;
-- una pausa posterior no alcanza una petición ya emitida (límite técnico real).
CREATE OR REPLACE FUNCTION public.whatsapp_gate_outbound_send(p_to text, p_id uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('whatsapp_ingest', 0));
  IF p_to IS NULL THEN RETURN false; END IF;
  IF public.whatsapp_dispatch_drop_reason(p_to) IS NOT NULL THEN RETURN false; END IF;
  IF p_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM whatsapp_outbound_messages o WHERE o.id = p_id AND o.send_status = 'pending'
  ) THEN RETURN false; END IF;
  RETURN true;
END $$;

REVOKE ALL ON FUNCTION public.whatsapp_gate_outbound_send(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_gate_outbound_send(text, uuid) TO service_role;
