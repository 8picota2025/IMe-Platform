/**
 * Landing china independiente. No es traducción de las otras landings.
 * Keywords y estructura: estudio zh-keywords.md (30-12-2026).
 * Afirmaciones regulatorias: docs/invima-landings-validacion.md. A validar antes de publicar.
 */

export const INVIMA_ZH_PATH = '/zh/invima-zhuce-zhizaoshang/';

/**
 * atencionEnChino: comunicación escrita en chino (correo, WeChat y formulario,
 * con apoyo de traducción). No promete llamadas ni reuniones en chino.
 * wechat y nda quedan activos por confirmación del propietario.
 */
export const INVIMA_ZH_FLAGS = {
  atencionEnChino: true,
  wechat: true,
  nda: true,
} as const;

/** ID de WeChat de empresa. Vacío: el bloque de WeChat no se muestra. */
export const INVIMA_ZH_WECHAT_ID = 'I-ME_Colombia';

/** QR de WeChat recortado. Vacío: no se muestra. */
export const INVIMA_ZH_WECHAT_QR = '/assets/img/wechat-qr-i-me.png';

export const INVIMA_ZH_TEXTOS_RESERVADOS = {
  atencionEnChino:
    '可用中文书面沟通：可通过邮件、微信和本页表格用中文写信，我们借助翻译处理。不提供中文电话或中文会议。',
  wechat: '微信',
  wechatScan: '微信扫码添加',
  wechatAlt: 'I-ME微信二维码，扫码添加IME Biomed Colombia',
  wechatCopy: '复制微信号',
  wechatCopied: '已复制',
  ndaTitle: '先签保密协议，再接收技术资料',
  ndaBody:
    '在接收产品技术资料之前，可以先签署保密协议（NDA）。我们只收取初步评估所需的资料，并按保密方式处理。',
} as const;

export const INVIMA_ZH = {
  title: '哥伦比亚医疗器械注册服务｜INVIMA注册与持证人-I-ME',
  description:
    '哥伦比亚医疗器械注册服务：为中国及海外制造商说明INVIMA卫生注册、销售许可、持证人与进口商安排。欢迎提交产品资料，获取初步评估与下一步。',
  keywords:
    '哥伦比亚医疗器械注册,哥伦比亚INVIMA注册,哥伦比亚INVIMA认证,医疗器械出口哥伦比亚,哥伦比亚医疗器械注册持有人,哥伦比亚医疗器械注册流程,拉美医疗器械注册,南美医疗器械准入',
  h1: '哥伦比亚医疗器械注册服务：面向中国医疗器械制造商的INVIMA注册支持',
  lead: '医疗器械要在哥伦比亚销售，通常需要先取得INVIMA卫生注册；受控技术生物医学设备则需要销售许可。具体适用哪一种，需按产品确认。I-ME是位于麦德林的哥伦比亚生物医药进口与分销企业，协助制造商评估产品、准备资料，并事先说明注册证持有人、进口商和CCAA安排。审批结果由INVIMA决定。',
  primaryCta: '提交产品资料，获取初步评估',
  whatsappCta: 'WhatsApp +57 313 724 7353',
  whatsappPrefill: '您好，我是医疗器械制造商，希望了解哥伦比亚INVIMA注册和注册证持有人安排。',
  imageAlt: '哥伦比亚医疗器械注册服务说明图，画面为明亮的设备资料准备场景',
  crumbHome: '首页',
  sections: [
    {
      id: 'ruta',
      h2: '通常需要先完成INVIMA卫生注册',
      paragraphs: [
        '医疗器械要在哥伦比亚销售，通常需要先取得INVIMA卫生注册；受控技术生物医学设备则需要销售许可。具体适用哪一种，需按产品确认。',
      ],
    },
    {
      id: 'invima',
      h2: '哥伦比亚INVIMA是什么？医疗器械进入哥伦比亚为什么需要注册',
      paragraphs: [
        'INVIMA是哥伦比亚负责食品、药品和医疗器械监管的主管机构。制造商常说的“INVIMA认证”，在医疗器械上通常对应卫生注册或注册证，而不是一张可以替代当地审批的外国证书。',
        '医疗器械要在哥伦比亚销售，一般需要先确认产品是否属于监管范围，以及适用哪一种注册路径。具体要求以INVIMA现行规定为准。',
      ],
    },
    {
      id: 'chizheng',
      h2: '注册证挂谁名下：持证人、进口商与CCAA',
      paragraphs: [
        '持证人是注册证上登记的主体。进口商负责把产品引入哥伦比亚。两者可以是同一家公司，也可以分开，取决于产品和合作安排。',
        '一开始就要确定谁是持证人、谁是进口商，因为这会改变所需文件和授权书。I-ME可以作为进口商和经销商，必要时也可以作为注册证持有人。I-ME希望成为众多经销商之一，而不是独家经销商，以便制造商的品牌在哥伦比亚尽可能成长。I-ME不是该品牌注册证的所有者。',
        'CCAA是INVIMA颁发给医疗器械进口商的储存和调配能力证书。进口和销售医疗器械的机构应当符合储存和调配能力的要求。I-ME持有CCAA（储存和调配能力证书）。',
      ],
    },
    {
      id: 'ziliao',
      h2: '哥伦比亚医疗器械注册需要什么资料',
      paragraphs: [
        '常见资料包括制造商授权、自由销售证书、质量相关证明、技术资料、标签和说明书。自由销售证书须准确列出型号和制造商。出口证书不能代替自由销售证书。并非每个产品都需要同一套文件。最终清单在初步评估后确认。',
        '在境外出具的官方文件（如自由销售证书）须办理海牙认证或领事认证；如不是西班牙语，须附官方翻译。',
      ],
    },
    {
      id: 'fenlei',
      h2: '产品分类与申报路径：自动注册与审评注册',
      paragraphs: [
        '哥伦比亚一般按风险将医疗器械分为I、IIa、IIb和III类。分类会影响申报路径和资料要求，应结合预期用途等因素判断。',
        '路径上常见自动注册和审评注册两种说法。自动注册并不表示可以不准备技术资料，也不表示提交后不再接受审查。类别和路径在评估中确认。',
      ],
    },
    {
      id: 'ce-fda',
      h2: '已有CE、FDA或NMPA注册证，还需要INVIMA注册吗',
      paragraphs: [
        'CE或FDA证书可以作为支持资料，但不能代替哥伦比亚的INVIMA注册，也不能单独构成简化通道。',
        '如果目前只有中国NMPA注册证，仍可准备申请，但可用的证明文件和资料要求需要按产品类别评估。我们不把外国证书直接等同于哥伦比亚注册结果。',
      ],
    },
    {
      id: 'liucheng',
      h2: '哥伦比亚医疗器械注册流程：我们如何协助',
      paragraphs: [
        '一般顺序是：了解产品和预期用途，判断分类与申报路径，核对资料缺口，准备申报文件，提交后跟进补正。每一步都以产品实际情况为准。',
        '您可以通过本页表格、邮件或WhatsApp提交制造商、型号、预期用途和已有证书。我们先做初步评估，再说明可提供的协助范围。',
      ],
    },
    {
      id: 'zhouqi',
      h2: '注册周期与费用：以INVIMA官方规定和产品评估为准',
      paragraphs: [
        '注册周期取决于产品类别、申报路径和资料完整程度。本页不承诺具体时间。方案中的参考日程说明的是I-ME的服务准备，不是INVIMA签发注册的日期。',
        '费用包括INVIMA官费和服务费用。官费以INVIMA公布的标准为准。本页不列出金额。服务范围和费用在评估后的方案中确认。',
      ],
    },
    {
      id: 'lamei',
      h2: '从哥伦比亚走向拉美市场',
      paragraphs: [
        '哥伦比亚常被制造商视为进入拉美市场的一个起点。哥伦比亚注册适用于哥伦比亚。其他国家有各自的注册要求。',
        '我们不把哥伦比亚注册说成可以自动用于秘鲁、厄瓜多尔、墨西哥或智利。如果您有其他目标市场，可以在评估时说明，我们只提供初步建议。',
      ],
    },
    {
      id: 'ime',
      h2: '为什么选择哥伦比亚本地合作伙伴I-ME',
      paragraphs: [
        '公司信息：International Medical Enterprise IME S.A.S.，NIT 901871720-1，地址CR 43 A 1 50，Medellín，电话和WhatsApp +57 313 724 7353，邮箱info@i-me.com.co。',
        '哥伦比亚时间比中国时间晚13小时。',
        '可用中文书面沟通：可通过邮件、微信和本页表格用中文写信，我们借助翻译处理。不提供中文电话或中文会议。联系方式：本页表格、邮件 info@i-me.com.co，以及 WhatsApp +57 313 724 7353。本页不承诺回复时限，也不表示I-ME在中国设有办公室或团队。',
      ],
    },
  ],
  faqTitle: '常见问题',
  faqs: [
    {
      q: '哥伦比亚医疗器械注册需要什么资料？',
      a: '通常包括制造商授权文件、自由销售证书、质量体系证明、技术资料、标签和说明书等，具体取决于产品类别和申报路径。我们可先做初步评估，列出您产品所需的资料清单。',
    },
    {
      q: '外国制造商可以作为注册证持有人吗？',
      a: '持证人的资格和条件以INVIMA现行规定为准。我们可以根据您的情况，说明可选的持证和进口安排。',
    },
    {
      q: '我的经销商应该作为注册证持有人吗？',
      a: '持证人是注册证上登记的主体，日后更换合作伙伴时可能涉及注册证的变更或转让。建议在首次申报前明确注册证归属，并写入书面协议。',
    },
    {
      q: 'I-ME可以担任持证人或进口商吗？',
      a: 'I-ME可以作为进口商和经销商，必要时也可以作为注册证持有人。I-ME希望成为众多经销商之一，而不是独家经销商，以便制造商的品牌在哥伦比亚尽可能成长。I-ME不是该品牌注册证的所有者。',
    },
    {
      q: '什么是CCAA？进口商需要CCAA吗？',
      a: 'CCAA是INVIMA颁发给医疗器械进口商的储存和调配能力证书。进口和销售医疗器械的机构应当符合储存和调配能力的要求。I-ME持有CCAA（储存和调配能力证书）。',
    },
    {
      q: '哥伦比亚医疗器械如何分类？',
      a: '哥伦比亚一般按风险将医疗器械分为I、IIa、IIb和III类，分类影响申报路径和资料要求。分类应依据产品的预期用途等确定。',
    },
    {
      q: '已有CE或FDA认证，还需要INVIMA注册吗？',
      a: 'CE或FDA证书可作为支持资料，但不能代替哥伦比亚的注册。具体如何使用，需要根据产品评估。',
    },
    {
      q: '只有中国NMPA注册证，可以申请INVIMA注册吗？',
      a: '可以准备申请，但资料要求和可使用的证明文件需按产品类别评估。NMPA注册证不能代替INVIMA注册。',
    },
    {
      q: '自由销售证书需要海牙认证吗？',
      a: '在境外出具的官方文件（如自由销售证书）须办理海牙认证或领事认证；如不是西班牙语，须附官方翻译。',
    },
    {
      q: '哥伦比亚医疗器械注册周期多久？',
      a: '时间取决于产品类别、申报路径和资料完整程度。我们不承诺具体时间。初步评估后说明的参考日程，是I-ME的服务准备，不是INVIMA签发注册的日期。',
    },
    {
      q: '哥伦比亚医疗器械注册费用是多少？',
      a: '费用包括INVIMA官费和服务费用，官费以INVIMA公布的收费标准为准。本页不列出金额。请联系我们获取针对您产品的评估。',
    },
    {
      q: '注册证有效期多长？如何续期？',
      a: '有效期和续期规则以INVIMA现行规定为准。我们可以协助评估续期和变更事项。',
    },
    {
      q: '可以更换进口商吗？',
      a: '进口权和持证是两件不同的事：制造商可以在同一注册证下授权多个进口商。进口商的增加或变更通常通过注册证变更办理，具体以INVIMA规定为准。',
    },
    {
      q: 'INVIMA把注册证发给谁？',
      a: 'INVIMA以持证人的名义签发注册证。办理手续的一方不会因此成为注册证的所有者，其他国家的注册也不会转移到哥伦比亚。',
    },
    {
      q: '多个型号可以放在同一张注册证上吗？',
      a: '如果多个型号的持证人、制造商、风险类别、通用名称和预期用途相同，且差异不影响安全，可以放在同一张注册证上（2005年第4725号法令第28条，以及第500-1298-2013号通告）。否则，每个型号需要单独注册。',
    },
    {
      q: '在哥伦比亚注册后，可以进入其他拉美国家吗？',
      a: '每个国家有自己的注册要求。哥伦比亚注册不自动等于其他国家的准入。我们可以根据您的目标市场提供初步建议。',
    },
    {
      q: 'I-ME能保证注册获批吗？',
      a: '不能。审批结果由INVIMA决定。我们的工作是帮助您准备完整、规范的申报资料并跟进流程。',
    },
  ],
  guidesTitle: '相关说明（英文指南）',
  guides: [
    { title: '英文指南：INVIMA法规说明', href: '/en/knowledge/topic/invima-regulation/' },
    {
      title: '英文指南：生物医学设备的INVIMA注册说明',
      href: '/en/knowledge/invima-registration-biomedical-equipment/',
    },
  ],
  formTitle: '提交产品资料，获取初步评估',
  formIntro:
    '请填写公司、国家、制造商、产品类型和型号。我们会回复可协助的范围和下一步。服务内容以评估后的方案为准。',
  formNote:
    '如果表格无法提交，请直接发送邮件至 info@i-me.com.co，或使用 WhatsApp +57 313 724 7353。',
  closeTitle: '联系I-ME',
  closeBody:
    'International Medical Enterprise IME S.A.S. · CR 43 A 1 50, Medellín · +57 313 724 7353 · info@i-me.com.co · NIT 901871720-1',
  langNavLabel: '本页语言',
  form: {
    legend: '制造商与产品',
    name: '姓名',
    company: '公司',
    country: '国家',
    countryPlaceholder: '例如：中国',
    email: '公司邮箱',
    phone: '电话或 WhatsApp',
    manufacturer: '制造商 / 品牌',
    productType: '产品类型',
    productPlaceholder: '例如：监护仪、灭菌器',
    skus: '型号',
    skusPlaceholder: '例如：3、12',
    requestType: '申请类型',
    select: '请选择',
    timeline: '时间计划',
    timeline03: '0–3个月',
    timeline412: '4–12个月',
    timelineExplore: '初步了解',
    message: '留言',
    messagePlaceholder: '预期用途、已有CE、FDA或NMPA证书，以及目前已准备的资料',
    consentBefore: '我同意就本次评估与我联系，并遵守',
    privacy: '隐私政策',
    consentAnd: '和',
    habeas: '个人数据授权',
    consentAfter: '。',
    whatsappFallback: '打开 WhatsApp',
    aria: 'INVIMA注册初步评估表',
  },
  projectOptions: [
    { value: 'evaluacion_producto', label: '产品评估 / 注册路径' },
    { value: 'cotizar_acompanamiento', label: '注册协助方案' },
    { value: 'esquema_importador', label: '持证人 / 进口商 / CCAA' },
    { value: 'expediente', label: '资料核对或准备' },
  ],
} as const;
