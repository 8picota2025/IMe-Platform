import { ESTADOS_PREPAGO } from './verificacion-pago.ts';

/**
 * Minimal structural client used by Edge Functions to claim a paid transition.
 * Keeping this interface local makes the helper unit-testable without importing
 * the Supabase runtime into the browser test suite.
 */
export interface PaymentStateClient {
  from(table: string): {
    update(values: Record<string, unknown>): {
      eq(
        column: string,
        value: string
      ): {
        neq(
          column: string,
          value: string
        ): {
          in(
            column: string,
            values: readonly string[]
          ): {
            select(columns: string): {
              maybeSingle(): Promise<{
                data: { id: string } | null;
                error: { message: string } | null;
              }>;
            };
          };
        };
      };
    };
  };
}

export interface PaidTransitionClaim {
  claimed: boolean;
  error: string | null;
}

/**
 * Atomically changes a non-paid order to paid and returns whether this caller
 * won the transition. Only the winner may execute customer/provider side effects.
 * The pre-payment filter stops a resent webhook from re-claiming an order that was
 * already paid and moved on (preparing, shipped, refunded).
 */
export async function claimPaidTransition(
  client: PaymentStateClient,
  pedidoId: string,
  /** `desde`: solo si sigue en el estado leído. `metadata`: se guarda en la misma escritura. */
  opts: { desde?: string; metadata?: Record<string, unknown> } = {}
): Promise<PaidTransitionClaim> {
  const { data, error } = await client
    .from('pedidos')
    .update({ estado: 'pagado', ...(opts.metadata ? { metadata: opts.metadata } : {}) })
    .eq('id', pedidoId)
    .neq('estado', 'pagado')
    .in('estado', opts.desde ? ESTADOS_PREPAGO.filter(e => e === opts.desde) : ESTADOS_PREPAGO)
    .select('id')
    .maybeSingle();

  if (error) return { claimed: false, error: error.message };
  return { claimed: data !== null, error: null };
}
