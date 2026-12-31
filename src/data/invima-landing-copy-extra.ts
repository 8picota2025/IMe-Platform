/**
 * Copias ZH, PT, JA, DE y KO de la landing INVIMA para fabricantes.
 * Mismo esquema que español e inglés. Sin tarifas ni promesa de aprobación.
 */
import type { InvimaLandingCopy } from './invima-landing-copy';

export const ZH: InvimaLandingCopy = {
  heroAlt: '哥伦比亚医疗器械注册服务说明图，画面为设备资料准备场景',
  title: '哥伦比亚 INVIMA 医疗器械注册服务',
  description:
    '面向希望在哥伦比亚销售医疗器械和生物医学设备的海外制造商，提供 INVIMA 卫生注册服务。可先申请产品评估。',
  h1: '哥伦比亚 INVIMA 医疗器械注册服务（面向海外制造商）',
  lead: 'I-ME 协助中国及其他国家的制造商，在哥伦比亚销售医疗器械和生物医学设备。服务包括产品评估、注册资料准备，以及注册持有人、进口商和 CCAA 方案。最终决定由 INVIMA 作出。',
  primaryCta: '申请产品评估',
  whatsappCta: 'WhatsApp +57 313 724 7353',
  whatsappPrefill: '您好，我是医疗器械制造商，希望请 I-ME 评估哥伦比亚 INVIMA 注册。',
  trust: [
    'International Medical Enterprise IME S.A.S.',
    'NIT 901871720-1',
    'CR 43 A 1 50，麦德林',
    '生物医学设备进口商与经销商',
  ],
  audienceTitle: '这项服务适合谁',
  audience: [
    {
      title: '在哥伦比亚尚无机构的制造商',
      body: '生产在境外，销售前需要明确注册路径、持有人和进口商安排。',
    },
    {
      title: '通过经销商进入市场的制造商',
      body: '产品已由第三方销售，希望核对注册持有人以及进口如何安排。',
    },
    {
      title: '注册登记在第三方名下',
      body: '已有注册，但不在制造商名下。我们按个案评估持有人和进口商方案。',
    },
    {
      title: '先进入哥伦比亚，再讨论其他市场',
      body: '希望以哥伦比亚为第一个市场。哥伦比亚注册适用于哥伦比亚；其他国家的范围在方案中确认。',
    },
  ],
  servicesTitle: 'I-ME 提供什么',
  servicesIntro: '具体范围在看到产品、型号和现有文件后确认。本页不公布费用。',
  services: [
    { title: '注册持有人', body: '评估制造商能否作为持有人，以及申报需要哪一方本地主体。' },
    { title: '进口商', body: '明确进口商角色，以及它与持有人、设备进入哥伦比亚之间的关系。' },
    { title: 'CCAA', body: '评估进口商是否需要仓储与储存条件能力证明，以及个案可能适用的例外。' },
    { title: '分类与路径', body: '说明风险类别，以及通常走自动注册还是审评注册。' },
    { title: '注册资料', body: '核对现有文件、缺口，并在递交前准备资料。' },
    { title: '续期与变更', body: '在约定范围内协助注册续期和变更。' },
    { title: '更换进口商', body: '在注册和现行规则允许时，评估如何通过变更增加或更换进口商。' },
  ],
  processTitle: '我们如何开展工作',
  process: [
    { title: '初步诊断', body: '请提供制造商、国家、产品类型、型号和已有证书。' },
    { title: '分类与路径', body: '评估可能的类别和注册路径。这是专业判断，不是 INVIMA 的决定。' },
    { title: '文件审核', body: '对照自由销售证明或其他证书、厂家授权、质量文件、技术资料和标签。' },
    { title: '准备与递交', body: '在方案范围内准备资料，并协调持有人、进口商和递交。' },
    { title: '跟进', body: '协助约定范围内的补正。主管机关的时限不由 I-ME 决定。' },
  ],
  chinaTitle: '如果您在中国生产',
  chinaBody:
    '许多中国制造商要在哥伦比亚销售，需要 INVIMA 注册，但当地没有团队。起点是具体产品，而不是通用模板。',
  chinaPoints: [
    '请提供型号、预期用途，以及是否已有 CE、FDA 或其他销售证明。',
    '非西班牙语文书通常需要正式翻译。公证或附加证明书按文件逐一核对。',
    '我们可以用英语或西班牙语沟通。申报语言以手续要求为准。',
    '第一步是评估。范围、持有人与进口商安排以及正式方案，评估后再确认。',
  ],
  rolesTitle: '持有人、进口商与 CCAA',
  rolesBody: [
    '持有人是卫生注册上记载的主体。制造商负责生产。进口商负责把产品引入哥伦比亚。这些角色可能相同，也可能不同。',
    '海外制造商通常需要在销售前确定持有人和进口商。I-ME 可以评估是否担任持有人、代表或进口商。能否这样做，以方案确认为准，不以本页为准。',
    'CCAA 是仓储与储存条件能力证明。许多情况下进口商须持有有效证明。存在例外，需结合产品和适用规则核对。',
  ],
  docsTitle: '常见文件',
  docsIntro: '以下为参考清单。并非每个产品都需要同一套文件。最终清单在评估中确认。',
  docs: [
    '自由销售证明，或该来源地手续接受的其他证明。',
    '当持有人不是制造商时，需要厂家授权或委托文件。',
    '如个案要求，提供制造商质量证书。',
    '产品技术资料和预期用途。',
    '标签和说明书。在哥伦比亚通常要求西班牙文，按产品确认。',
  ],
  faqTitle: '常见问题',
  faqs: [
  ],
  guidesTitle: '说明性指南',
  guides: [
    { title: '英文指南：INVIMA 法规', href: '/en/knowledge/topic/invima-regulation/' },
    {
      title: '英文指南：生物医学设备注册',
      href: '/en/knowledge/invima-registration-biomedical-equipment/',
    },
    {
      title: '英文指南：采购医疗设备核对清单',
      href: '/en/knowledge/invima-checklist-buying-medical-equipment/',
    },
  ],
  formTitle: '申请产品评估',
  formIntro:
    '请填写公司、国家、制造商、产品类型和型号。我们会回复可能的范围和下一步。服务内容以方案为准。',
  closeTitle: '告诉我们您的产品',
  closeBody:
    'International Medical Enterprise IME S.A.S. · CR 43 A 1 50, Medellín · +57 313 724 7353 · info@i-me.com.co · NIT 901871720-1',
  companyLine: '办公地点在麦德林。可通过表格、电子邮件或 WhatsApp 联系。',
  langNavLabel: '本页语言',
  form: {
    legend: '制造商与产品',
    name: '姓名',
    company: '公司',
    country: '国家',
    countryPlaceholder: '例如：中国、德国、日本…',
    email: '公司邮箱',
    phone: '电话或 WhatsApp',
    manufacturer: '制造商 / 品牌',
    productType: '产品类型',
    productPlaceholder: '例如：监护仪、灭菌器…',
    skus: '型号或参考号',
    skusPlaceholder: '例如：3、12、40…',
    requestType: '申请类型',
    select: '请选择…',
    timeline: '时间计划',
    timeline03: '0–3 个月',
    timeline412: '4–12 个月',
    timelineExplore: '早期了解',
    message: '留言',
    messagePlaceholder: '预期用途、CE、FDA 或自由销售证明，以及已准备的材料…',
    consentBefore: '我授权就本次监管评估进行联系，并遵守',
    privacy: '隐私政策',
    consentAnd: '和',
    habeas: '个人数据授权',
    consentAfter: '。',
    whatsappFallback: '打开 WhatsApp',
    aria: 'INVIMA 制造商评估表',
  },
  projectOptions: [
    { value: 'evaluacion_producto', label: '产品评估 / 注册路径' },
    { value: 'cotizar_acompanamiento', label: 'INVIMA 协助报价' },
    { value: 'esquema_importador', label: '确定持有人 / 进口商 / CCAA' },
    { value: 'expediente', label: '资料审核或准备' },
  ],
};

export const PT: InvimaLandingCopy = {
  heroAlt:
    'Consultório com maca e equipamento de diagnóstico, imagem de referência do serviço regulatório',
  title: 'Registro Sanitário INVIMA de dispositivos médicos | I-ME',
  description:
    'Serviço de registro sanitário INVIMA para fabricantes que querem vender dispositivos e equipamentos biomédicos na Colômbia. Avaliação inicial do produto.',
  h1: 'Registro Sanitário INVIMA de dispositivos médicos',
  lead: 'Avaliamos o produto e preparamos o dossiê. A decisão cabe ao INVIMA.',
  primaryCta: 'Solicitar avaliação',
  whatsappCta: 'WhatsApp +57 313 724 7353',
  whatsappPrefill:
    'Olá, sou fabricante e quero avaliar com a I-ME o registro sanitário INVIMA do meu produto.',
  trust: [
    'International Medical Enterprise IME S.A.S.',
    'NIT 901871720-1',
    'CR 43 A 1 50, Medellín',
    'Importador e distribuidor biomédico',
  ],
  audienceTitle: 'Para quem é este serviço',
  audience: [
    {
      title: 'Fabricante sem presença na Colômbia',
      body: 'Produz fora do país e precisa de um caminho claro para registro, titular e importador antes de vender.',
    },
    {
      title: 'Fabricante que vende por um distribuidor',
      body: 'O produto já chega ao mercado por um terceiro, e você quer rever quem figura como titular e como a importação está organizada.',
    },
    {
      title: 'Registro em nome de um terceiro',
      body: 'O registro existe, mas não está no nome do fabricante. Revisamos as opções de titularidade e importador conforme o caso.',
    },
    {
      title: 'Colômbia primeiro, depois a conversa regional',
      body: 'Você quer a Colômbia como primeiro mercado. O registro colombiano vale na Colômbia. O alcance em outros países é confirmado na proposta.',
    },
  ],
  servicesTitle: 'O que a I-ME faz',
  servicesIntro:
    'O alcance exato é confirmado depois de ver o produto, os modelos e os documentos disponíveis. Esta página não publica valores.',
  services: [
    {
      title: 'Titular do registro',
      body: 'Revisamos se o fabricante pode figurar como titular e qual parte local o pedido exige.',
    },
    {
      title: 'Importador',
      body: 'Definimos o papel do importador e como ele se relaciona com o titular e com a entrada do equipamento na Colômbia.',
    },
    {
      title: 'CCAA',
      body: 'O CCAA é o certificado de capacidade de armazenamento e acondicionamento expedido pelo INVIMA. Os estabelecimentos importadores e comercializadores de dispositivos médicos devem cumprir os requisitos de capacidade de armazenamento e acondicionamento.',
    },
    {
      title: 'Classificação e rota',
      body: 'A classe orienta a rota: os dispositivos das classes I e IIa que não são de tecnologia controlada exigem registro sanitário automático, e os das classes IIb e III que não são de tecnologia controlada, registro sanitário com avaliação técnica. Os equipamentos biomédicos de tecnologia controlada, inclusive os usados ou recondicionados, exigem permissão de comercialização. A classe é declarada pelo fabricante.',
    },
    {
      title: 'Dossiê',
      body: 'Revisamos os documentos disponíveis, as lacunas e a preparação do dossiê antes do protocolo.',
    },
    {
      title: 'Renovação e alterações',
      body: 'Acompanhamos renovações e alterações do registro quando fizerem parte do alcance acordado.',
    },
    {
      title: 'Troca de importador',
      body: 'Revisamos como incluir ou trocar importadores por meio de uma alteração, quando o registro e a norma permitirem.',
    },
  ],
  processTitle: 'Como trabalhamos',
  process: [
    {
      title: 'Diagnóstico',
      body: 'Você envia fabricante, país, tipo de produto, modelos e os certificados que já possui.',
    },
    {
      title: 'Classificação e rota',
      body: 'Revisamos a classe provável e a rota de registro a avaliar. É uma orientação, não uma decisão do INVIMA.',
    },
    {
      title: 'Revisão documental',
      body: 'Confrontamos o certificado de livre venda ou outros certificados, a autorização do fabricante, a qualidade, a ficha técnica e os rótulos.',
    },
    {
      title: 'Preparação e protocolo',
      body: 'Preparamos o dossiê e coordenamos titular, importador e protocolo dentro do alcance da proposta.',
    },
    {
      title: 'Acompanhamento',
      body: 'Acompanhamos exigências ou correções acordadas. Os prazos da autoridade não são definidos pela I-ME.',
    },
  ],
  chinaTitle: 'Se você fabrica na China',
  chinaBody:
    'Muitos fabricantes chineses precisam do registro INVIMA para vender na Colômbia e não têm equipe local. O ponto de partida é o produto concreto, não um modelo genérico.',
  chinaPoints: [
    'Informe modelos, uso pretendido e se já tem CE, FDA ou outro certificado de venda.',
    'Os documentos oficiais emitidos no exterior, como o certificado de livre venda, devem estar apostilados ou legalizados por via consular e, se não estiverem em espanhol, exigem tradução oficial.',
    'O atendimento é em inglês e espanhol. Antes de receber a documentação técnica, oferecemos um acordo de confidencialidade (NDA). O dossiê é apresentado no idioma exigido pelo trâmite.',
    'O primeiro passo é a avaliação. Alcance, esquema de titular e importador e a proposta são confirmados depois.',
  ],
  rolesTitle: 'Titular, importador e CCAA',
  rolesBody: [
    'O titular é quem figura no registro sanitário. O fabricante produz o equipamento. O importador introduz o produto na Colômbia. Esses papéis podem coincidir ou não.',
    'É preciso definir desde o início quem será o titular e quem será o importador, porque isso muda os documentos e a carta de autorização. A I-ME pode atuar como importadora e distribuidora e, se for necessário, como titular do registro. A I-ME quer ser mais um distribuidor, não exclusivo, para que a marca do fabricante cresça o máximo possível na Colômbia. A I-ME não é dona do registro da marca.',
    'O CCAA é o certificado de capacidade de armazenamento e acondicionamento expedido pelo INVIMA. Os estabelecimentos importadores e comercializadores de dispositivos médicos devem cumprir os requisitos de capacidade de armazenamento e acondicionamento. A I-ME tem CCAA (Certificado de Capacidade de Armazenamento e Acondicionamento). Se o seu esquema de importação tiver alguma particularidade, ela é revista com o produto e com a norma vigente.',
  ],
  docsTitle: 'Documentos habituais',
  docsIntro:
    'Lista orientativa. Nem todo produto pede o mesmo conjunto. A lista final é confirmada na avaliação.',
  docs: [
    'O certificado de livre venda deve listar exatamente os modelos e o fabricante. É expedido pela autoridade competente do país de origem. Se o produto não for vendido no país de origem, o certificado de um país de referência ou o documento da autoridade competente admitido pela norma. Um certificado de exportação não substitui o certificado de livre venda.',
    'Autorização ou procuração do fabricante, quando o titular não é o próprio fabricante.',
    'Certificados de qualidade do fabricante, se o caso os exigir.',
    'Documentação técnica do produto e do uso pretendido.',
    'Rótulos e instruções. O rótulo da embalagem deve trazer em espanhol a informação mínima exigida, e o folheto, quando houver, deve estar em espanhol. Em equipamentos importados, o rótulo, a embalagem ou as instruções devem incluir também o nome e o endereço do importador ou do representante autorizado pelo fabricante.',
  ],
  faqTitle: 'Perguntas frequentes',
  faqs: [
    {
      q: 'Um fabricante estrangeiro pode ser titular do registro sanitário?',
      a: 'Um fabricante estrangeiro pode figurar como titular na prática, embora o decreto não o diga de forma expressa. Para vender na Colômbia, o fabricante também precisa autorizar quem importe ou comercialize, que normalmente é um estabelecimento na Colômbia. A I-ME revisa esse caminho na avaliação.',
    },
    {
      q: 'O que é o CCAA e quem deve tê-lo?',
      a: 'O CCAA é o certificado de capacidade de armazenamento e acondicionamento expedido pelo INVIMA. Os estabelecimentos importadores e comercializadores de dispositivos médicos devem cumprir os requisitos de capacidade de armazenamento e acondicionamento. A I-ME tem CCAA (Certificado de Capacidade de Armazenamento e Acondicionamento). Se o seu esquema de importação tiver alguma particularidade, ela é revista com o produto e com a norma vigente.',
    },
    {
      q: 'É preciso apostilar os documentos?',
      a: 'Os documentos oficiais emitidos no exterior, como o certificado de livre venda, devem estar apostilados ou legalizados por via consular e, se não estiverem em espanhol, exigem tradução oficial.',
    },
    {
      q: 'Como meu produto é classificado?',
      a: 'Na Colômbia, os dispositivos são agrupados nas classes I, IIa, IIb e III, conforme o risco e as regras aplicáveis. A classe orienta a rota: os dispositivos das classes I e IIa que não são de tecnologia controlada exigem registro sanitário automático, e os das classes IIb e III que não são de tecnologia controlada, registro sanitário com avaliação técnica. Os equipamentos biomédicos de tecnologia controlada, inclusive os usados ou recondicionados, exigem permissão de comercialização. A classe é declarada pelo fabricante. “Automático” não significa que o dossiê fique sem revisão posterior.',
    },
    {
      q: 'Quanto tempo leva o registro?',
      a: 'Não há um prazo único nem um prazo garantido. Influem a classe, a qualidade do dossiê e as exigências da autoridade. O calendário orientativo da proposta descreve a preparação do serviço da I-ME. Não é a data em que o INVIMA expede o registro.',
    },
    {
      q: 'Posso trocar de importador?',
      a: 'Os direitos de importação e a titularidade são coisas distintas: o fabricante pode autorizar vários importadores sob o mesmo registro. Em muitos casos é possível incluir ou trocar importadores por meio de uma alteração do registro. É preciso rever o ato vigente e os documentos do novo importador. A I-ME avalia essa troca quando ela faz parte do serviço.',
    },
    {
      q: 'Em nome de quem o INVIMA expede o registro?',
      a: 'O INVIMA expede o registro em nome do titular. Quem gerencia o trâmite não se torna dono do registro, e o registro de outro país não é transferido para a Colômbia.',
    },
    {
      q: 'Vários modelos podem ir em um só registro?',
      a: 'Vários modelos podem ir em um só registro se compartilharem titular, fabricante, classe de risco, denominação genérica e uso pretendido, e se as diferenças não afetarem a segurança (Decreto 4725 de 2005, art. 28, e Circular 500-1298-2013). Caso contrário, cada modelo precisa do próprio registro.',
    },
  ],
  guidesTitle: 'Guias informativos',
  guides: [],
  formTitle: 'Solicite a avaliação do seu produto',
  formIntro:
    'Informe empresa, país, fabricante, tipo de produto e modelos. Respondemos com o alcance possível e o próximo passo. A proposta confirma o serviço.',
  closeTitle: 'Fale conosco sobre o seu produto',
  closeBody:
    'Antes de receber a documentação técnica, oferecemos um acordo de confidencialidade (NDA). International Medical Enterprise IME S.A.S. · CR 43 A 1 50, Medellín · NIT 901871720-1',
  companyLine: 'Sede em Medellín. Contato comercial por formulário, e-mail ou WhatsApp.',
  langNavLabel: 'Idioma desta página',
  form: {
    legend: 'Fabricante e produto',
    name: 'Nome',
    company: 'Empresa',
    country: 'País',
    countryPlaceholder: 'Ex.: China, Alemanha, Japão…',
    email: 'E-mail corporativo',
    phone: 'Telefone ou WhatsApp',
    manufacturer: 'Fabricante / marca',
    productType: 'Tipo de produto',
    productPlaceholder: 'Ex.: monitor de sinais, autoclave…',
    skus: 'Modelos ou referências',
    skusPlaceholder: 'Ex.: 3, 12, 40…',
    requestType: 'Tipo de solicitação',
    select: 'Selecione…',
    timeline: 'Horizonte',
    timeline03: '0–3 meses',
    timeline412: '4–12 meses',
    timelineExplore: 'Exploração inicial',
    message: 'Mensagem',
    messagePlaceholder:
      'Uso pretendido, CE, FDA ou certificado de livre venda, e o que já está pronto…',
    consentBefore: 'Autorizo o contato sobre esta avaliação regulatória, conforme a ',
    privacy: 'política de privacidade',
    consentAnd: ' e a ',
    habeas: 'autorização de dados pessoais',
    consentAfter: '.',
    whatsappFallback: 'Abrir WhatsApp',
    aria: 'Formulário de avaliação INVIMA',
  },
  projectOptions: [
    { value: 'evaluacion_producto', label: 'Avaliação do meu produto / rota regulatória' },
    { value: 'cotizar_acompanamiento', label: 'Cotar acompanhamento INVIMA' },
    { value: 'esquema_importador', label: 'Definir titular / importador / CCAA' },
    { value: 'expediente', label: 'Revisão ou preparação do dossiê' },
  ],
};
