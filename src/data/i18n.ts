import { Language } from '../types/app';

export const UI_COPY: Record<
  Language,
  {
    brand: string;
    brandShort: string;
    studioSub: string;
    nav: {
      projects: string;
      import: string;
      workspace: string;
      materials: string;
      settings: string;
      newProject: string;
      login: string;
      register: string;
    };
    landing: {
      badge: string;
      heroTitle1: string;
      heroTitle2: string;
      heroSubtitle: string;
      ctaStart: string;
      ctaHow: string;
      stat1Val: string;
      stat1Label: string;
      stat2Val: string;
      stat2Label: string;
      stat3Val: string;
      stat3Label: string;
      heroCardTitle: string;
      heroCardMeta: string;
      heroCardTag: string;
      howKicker: string;
      howTitle: string;
      howSubtitle: string;
      step1Title: string;
      step1Desc: string;
      step1Foot: string;
      step2Title: string;
      step2Desc: string;
      step2Foot: string;
      step3Title: string;
      step3Desc: string;
      step3Foot: string;
      demoKicker: string;
      demoTitle: string;
      demoDesc: string;
      demoWallTitle: string;
      demoStageTag: string;
      demoNow: string;
      demoMaterialsLabel: string;
      modesKicker: string;
      modesTitle: string;
      modesSubtitle: string;
      creativeTitle: string;
      creativeSub: string;
      creativeTag: string;
      survivalTitle: string;
      survivalSub: string;
      survivalTag: string;
      secondScreenKicker: string;
      secondScreenTitle: string;
      secondScreenDesc: string;
      finalCtaTitle: string;
      finalCtaDesc: string;
      finalCtaBtn1: string;
      finalCtaBtn2: string;
      footerRights: string;
    };
    projects: {
      studioBadge: string;
      greeting: string;
      subtitle: string;
      activeProjects: string;
      totalBlocks: string;
      searchPlaceholder: string;
      filters: {
        all: string;
        inProgress: string;
        completed: string;
        favorites: string;
      };
      layer: string;
      blocks: string;
      progress: string;
      statusInProgress: string;
      statusCompleted: string;
      open3D: string;
      continueBtn: string;
      newCardTitle: string;
      newCardDesc: string;
      savedCount: string;
      importBtn: string;
    };
    importView: {
      badge: string;
      title: string;
      subtitle: string;
      formatGuide: string;
      dropTitle: string;
      dropSubtitle: string;
      selectFile: string;
      tip1Title: string;
      tip1Desc: string;
      tip2Title: string;
      tip2Desc: string;
      tip3Title: string;
      tip3Desc: string;
      previewHeader: string;
      readyBadge: string;
      dimensions: string;
      layers: string;
      total: string;
      materialsPreview: string;
      topMaterials: string;
      generateBtn: string;
      noModsNote: string;
      sampleModels: string;
    };
    workspace: {
      rotate360: string;
      isolateLayer: string;
      focusMode: string;
      exitFocus: string;
      stepsTitle: string;
      stepsHint: string;
      currentBadge: string;
      stepMaterials: string;
      typesLabel: string;
      layerAxisY: string;
      cameraAngle: string;
      iso: string;
      front: string;
      top: string;
      widthLabel: string;
      layerYLabel: string;
      holoActive: string;
      prevStep: string;
      nextStep: string;
      completeStep: string;
      hideRoof: string;
      measurements: string;
      centerModel: string;
      neededMaterial: string;
      buildModeLabel: string;
      modeLayers: string;
      modeParts: string;
      modeLayersShort: string;
      modePartsShort: string;
      isolatePart: string;
      stackParts: string;
      partsTitle: string;
      partsHint: string;
      partMaterials: string;
      north: string;
      south: string;
      east: string;
      west: string;
      blocksInPart: string;
      partProgress: string;
      stageStartShort: string;
      stageMidShort: string;
      stageEndShort: string;
      subStagesLabel: string;
      seeReadyBtn: string;
      stageMaterials: string;
      finishingBadge: string;
      viewIsolatedPart: string;
      viewFullBuildProgress: string;
      tagsToggle: string;
      tagFocusBtn: string;
      tagHintNote: string;
      rulerToggle: string;
      rulerWidth: string;
      rulerDepth: string;
      rulerHeight: string;
      sideGuideTitle: string;
      compassFront: string;
      compassBack: string;
      compassLeft: string;
      compassRight: string;
      spaceBoundsTitle: string;
      lotSpaceLabel: string;
      houseSpaceLabel: string;
      nextStepGhost: string;
      nextStepGhostDesc: string;
      stackHeightLabel: string;
      activeHeightLabel: string;
      restartProject: string;
      restartProjectTitle: string;
      scrubProgressLabel: string;
      bottom: string;
      cameraControlOrbit: string;
      cameraControlPan: string;
      activeBlockSpotlight: string;
      allBlocksChip: string;
      spotlightPerColumn: string;
      spotlightColumns: string;
      spotlightSwitchHint: string;
    };
    materials: {
      supplyBadge: string;
      title: string;
      subtitlePrefix: string;
      creativeMode: string;
      survivalMode: string;
      totalBlocks: string;
      stacksRef: string;
      creativeBadge: string;
      creativeTitle: string;
      creativeDesc: string;
      survivalBadge: string;
      survivalTitle: string;
      survivalDesc: string;
      searchPlaceholder: string;
      allCategories: string;
      colBlock: string;
      colId: string;
      colCategory: string;
      colExactQty: string;
      colStacks: string;
      colCollected: string;
      collectionProgress: string;
      collectedLabel: string;
      remainingLabel: string;
      allCollected: string;
      copiedPrefix: string;
    };
    settings: {
      title: string;
      subtitle: string;
      freeAccount: string;
      languageTitle: string;
      languageDesc: string;
      vizTitle: string;
      holoTitle: string;
      holoDesc: string;
      measureTitle: string;
      measureDesc: string;
      defaultModeTitle: string;
      defaultModeDesc: string;
      accountTitle: string;
      logout: string;
      updatedToast: string;
    };
  }
> = {
  pt: {
    brand: 'Star Building Assistant',
    brandShort: 'Star Building',
    studioSub: 'Estúdio 3D',
    nav: {
      projects: 'Meus Projetos',
      import: 'Importar',
      workspace: 'Espaço 3D',
      materials: 'Materiais',
      settings: 'Ajustes',
      newProject: 'Novo Projeto',
      login: 'Entrar',
      register: 'Criar Conta',
    },
    landing: {
      badge: 'Seu estúdio de arquitetura voxel em 3D',
      heroTitle1: 'Grandes ideias.',
      heroTitle2: 'Pequenos blocos.',
      heroSubtitle:
        'Transforme qualquer planta baixa ou modelo 3D em guias interativos camada por camada. Planeje materiais, visualize medidas exatas e construa sem ansiedade no seu ritmo.',
      ctaStart: 'Começar a construir',
      ctaHow: 'Veja como funciona',
      stat1Val: '+12.000',
      stat1Label: 'Projetos guiados',
      stat2Val: '100% PT-BR',
      stat2Label: 'Blocos e materiais',
      stat3Val: 'Camada a camada',
      stat3Label: 'Precisão espacial',
      heroCardTitle: 'Chalé das Cerejeiras',
      heroCardMeta: 'Camada 14 de 28 • 412 blocos restantes',
      heroCardTag: 'Passo a passo',
      howKicker: 'Como funciona',
      howTitle: 'Do esboço à construção final em 3 passos simples',
      howSubtitle:
        'Sem planilhas confusas ou vídeos pausados a cada segundo. Tudo foi pensado para manter seu foco no que importa: construir.',
      step1Title: 'Importe seu modelo 3D',
      step1Desc:
        'Carregue arquivos .schem, .litematic ou escolha um dos projetos prontos da nossa biblioteca comunitária.',
      step1Foot: 'Suporte a múltiplos formatos',
      step2Title: 'Confira a lista de materiais',
      step2Desc:
        'Veja exatamente quantos blocos de cada tipo você precisa, com contagem em packs e nomes traduzidos para PT-BR.',
      step2Foot: 'Cálculo automático de baús',
      step3Title: 'Construa camada por camada',
      step3Desc:
        'Isole andares, gire a câmera livremente e avance etapa por etapa com guias holográficos de posicionamento.',
      step3Foot: 'Zero erro de alinhamento',
      demoKicker: 'Precisão arquitetônica',
      demoTitle: 'Cada bloco no lugar certo, com medidas reais',
      demoDesc:
        'Acompanhe o progresso da sua parede, telhado ou fundação com indicadores visuais claros e contagem exata de recursos.',
      demoWallTitle: 'Progresso da Parede Sul',
      demoStageTag: 'Etapa 2 de 3',
      demoNow: 'Agora: Posicione 18× Tábuas de Carvalho sobre a fundação de pedra.',
      demoMaterialsLabel: 'Materiais desta etapa',
      modesKicker: 'Feito para o seu estilo',
      modesTitle: 'Criativo ou Survival? Você escolhe.',
      modesSubtitle:
        'O Star Building Assistant se adapta à forma como você gosta de jogar e construir.',
      creativeTitle: 'Modo Criativo',
      creativeSub: 'Foco em proporção e estética',
      creativeTag: 'Livre',
      survivalTitle: 'Modo Survival',
      survivalSub: 'Foco em planejamento e recursos',
      survivalTag: 'Econômico',
      secondScreenKicker: 'Segunda tela',
      secondScreenTitle: 'Seu guia no celular ou tablet, sem dar Alt+Tab',
      secondScreenDesc:
        'Deixe o jogo em tela cheia no monitor principal e acompanhe as camadas pelo celular ao lado do teclado. Sincronização instantânea na sua conta.',
      finalCtaTitle: 'Pronto para construir seu próximo mundo?',
      finalCtaDesc:
        'Crie sua conta gratuita em segundos, importe seu primeiro projeto e descubra como construir em 3D pode ser leve e divertido.',
      finalCtaBtn1: 'Criar conta gratuita',
      finalCtaBtn2: 'Explorar recursos',
      footerRights: '© 2026 Star Building Assistant. Todos os direitos reservados.',
    },
    projects: {
      studioBadge: 'Estúdio Criativo',
      greeting: 'Olá, Lucas! Vamos construir hoje?',
      subtitle:
        'Gerencie suas plantas 3D, acompanhe camadas e retome suas construções passo a passo.',
      activeProjects: 'projetos ativos',
      totalBlocks: 'blocos no total',
      searchPlaceholder: 'Buscar projeto por nome ou material...',
      filters: {
        all: 'Todos',
        inProgress: 'Em andamento',
        completed: 'Concluídos',
        favorites: 'Favoritos',
      },
      layer: 'Camada',
      blocks: 'blocos',
      progress: 'Progresso da construção',
      statusInProgress: 'Em andamento',
      statusCompleted: 'Concluído',
      open3D: 'Abrir no Espaço 3D',
      continueBtn: 'Continuar',
      newCardTitle: '+ Novo Projeto',
      newCardDesc: 'Comece uma planta do zero ou importe um esquema 3D (.schem, .litematic)',
      savedCount: 'plantas arquitetônicas salvas',
      importBtn: '+ Importar',
    },
    importView: {
      badge: 'Assistente de Importação',
      title: 'Importação de Arquivos',
      subtitle:
        'Carregue seu esquema voxel para gerar instruções passo a passo em camadas 3D.',
      formatGuide: 'Guia de Formatos',
      dropTitle: 'Arraste e solte seu arquivo aqui',
      dropSubtitle:
        'Compatível com projetos exportados do Litematica, WorldEdit e MCEdit. Processamento local rápido no navegador.',
      selectFile: 'Selecionar Arquivo do Computador',
      tip1Title: 'Divisão por Camadas',
      tip1Desc: 'Convertemos automaticamente a altura Y em etapas visuais fáceis de seguir.',
      tip2Title: 'Lista de Materiais',
      tip2Desc: 'Contagem exata de blocos e texturas traduzidas antes de começar.',
      tip3Title: 'Pronto em Segundos',
      tip3Desc: 'Processamento local rápido para manter seus esquemas seguros.',
      previewHeader: 'Pré-visualização do Arquivo',
      readyBadge: 'Pronto',
      dimensions: 'Dimensões',
      layers: 'Camadas',
      total: 'Total',
      materialsPreview: 'Prévia de Materiais',
      topMaterials: 'principais',
      generateBtn: 'Gerar Espaço de Construção 3D →',
      noModsNote: 'Funciona como manual interativo passo a passo, sem necessidade de mods.',
      sampleModels: 'Modelos prontos para testar',
    },
    workspace: {
      rotate360: 'Girar Câmera',
      isolateLayer: 'Isolar Camada',
      focusMode: 'Modo Foco (Tela Cheia)',
      exitFocus: 'Sair do Modo Foco',
      stepsTitle: 'Etapas da Construção',
      stepsHint: 'Clique em uma etapa para focar os blocos no espaço 3D.',
      currentBadge: 'Atual',
      stepMaterials: 'Materiais da etapa atual',
      typesLabel: 'tipos',
      layerAxisY: 'Camada (Eixo Y)',
      cameraAngle: 'Ângulo da Câmera',
      iso: 'Isométrica',
      front: 'Frontal',
      top: 'Topo',
      widthLabel: 'Largura',
      layerYLabel: 'Camada Y',
      holoActive: 'Guias Holográficas Ativas • Encaixe Magnético',
      prevStep: 'Anterior',
      nextStep: 'Próximo',
      completeStep: 'Concluir Etapa ✓',
      hideRoof: 'Ocultar telhado',
      measurements: 'Medidas',
      centerModel: 'Centralizar',
      neededMaterial: 'Material necessário',
      buildModeLabel: 'Modo de Construção',
      modeLayers: 'Por Camadas',
      modeParts: 'Por Paredes & Partes',
      modeLayersShort: 'Camadas',
      modePartsShort: 'Paredes',
      isolatePart: 'Isolar Parte',
      stackParts: 'Acumular partes',
      partsTitle: 'Construir por Paredes & Partes',
      partsHint: 'Escolha uma parede, área externa ou só decorações para focar no 3D.',
      partMaterials: 'Materiais desta parte',
      north: 'Fundos (N)',
      south: 'Frente (S)',
      east: 'Direito (L)',
      west: 'Esquerdo (O)',
      blocksInPart: 'blocos nesta parte',
      partProgress: 'Sub-projeto',
      stageStartShort: '1. Começo',
      stageMidShort: '2. Meio',
      stageEndShort: '3. Fim',
      subStagesLabel: 'Montagem desta parte',
      seeReadyBtn: 'Ver pronto',
      stageMaterials: 'Materiais desta etapa',
      finishingBadge: 'Finalização',
      viewIsolatedPart: 'Só este sub-projeto',
      viewFullBuildProgress: 'Montando no projeto todo',
      tagsToggle: 'Guia de Lados',
      tagFocusBtn: 'Ver e construir este lado →',
      tagHintNote: 'Clique em um item lateral para focar sem cobrir o 3D.',
      rulerToggle: 'Régua 3D',
      rulerWidth: 'Lado a lado (X)',
      rulerDepth: 'Frente–Fundos (Z)',
      rulerHeight: 'Para cima (Y)',
      sideGuideTitle: 'Onde fica cada lado',
      compassFront: 'Frente',
      compassBack: 'Fundos',
      compassLeft: 'Esq.',
      compassRight: 'Dir.',
      spaceBoundsTitle: 'Medidas do Espaço',
      lotSpaceLabel: 'Terreno livre',
      houseSpaceLabel: 'Área da casa',
      nextStepGhost: 'Próximo passo',
      nextStepGhostDesc: 'Quadrados vazados da continuação',
      stackHeightLabel: 'Pilha nesta fase',
      activeHeightLabel: 'Altura atual',
      restartProject: 'Reiniciar',
      restartProjectTitle: 'Reiniciar projeto do início',
      scrubProgressLabel: 'Arraste para ir a qualquer etapa do projeto',
      bottom: 'Por Baixo',
      cameraControlOrbit: 'Girar livre (360°)',
      cameraControlPan: 'Mover posição livre',
      activeBlockSpotlight: 'Bloco em destaque agora',
      allBlocksChip: 'Todos',
      spotlightPerColumn: 'por coluna',
      spotlightColumns: 'colunas',
      spotlightSwitchHint: 'Clique em um material para destacar só ele no 3D',
    },
    materials: {
      supplyBadge: 'Lista de Suprimentos',
      title: 'Inventário de Materiais',
      subtitlePrefix: 'Confira a contagem exata de blocos, IDs técnicos e stacks para construir',
      creativeMode: 'Modo Criativo',
      survivalMode: 'Modo Survival',
      totalBlocks: 'Total de Blocos',
      stacksRef: 'Referência em Stacks (64)',
      creativeBadge: 'Criativo Ativo',
      creativeTitle: 'Acesso Ilimitado',
      creativeDesc: 'Use os IDs técnicos para buscar rápido no menu criativo.',
      survivalBadge: 'Survival Ativo',
      survivalTitle: 'Planejamento de Coleta',
      survivalDesc: 'Marque os blocos coletados e acompanhe stacks de 64 automaticamente.',
      searchPlaceholder: 'Buscar por nome ou ID (ex: oak_planks)...',
      allCategories: 'Todos',
      colBlock: 'Bloco',
      colId: 'ID Técnico',
      colCategory: 'Categoria',
      colExactQty: 'Quantidade Exata',
      colStacks: 'Stacks (64 blocos)',
      colCollected: 'Coleta Survival',
      collectionProgress: 'Progresso de coleta',
      collectedLabel: 'coletado',
      remainingLabel: 'Faltam',
      allCollected: 'Tudo coletado!',
      copiedPrefix: 'Copiado:',
    },
    settings: {
      title: 'Ajustes e Preferências',
      subtitle: 'Personalize sua experiência de construção 3D.',
      freeAccount: 'Conta gratuita',
      languageTitle: 'Idioma',
      languageDesc: 'Escolha o idioma da interface e dos materiais.',
      vizTitle: 'Preferências de Visualização 3D',
      holoTitle: 'Guias holográficas',
      holoDesc: 'Exibir contorno translúcido da próxima camada',
      measureTitle: 'Medidas automáticas',
      measureDesc: 'Mostrar dimensões de blocos ao selecionar',
      defaultModeTitle: 'Modo Padrão de Inventário',
      defaultModeDesc: 'Define como a lista de materiais é calculada.',
      accountTitle: 'Conta',
      logout: 'Sair',
      updatedToast: 'Preferência atualizada',
    },
  },
  en: {
    brand: 'Star Building Assistant',
    brandShort: 'Star Building',
    studioSub: '3D Studio',
    nav: {
      projects: 'My Projects',
      import: 'Import',
      workspace: '3D Space',
      materials: 'Materials',
      settings: 'Settings',
      newProject: 'New Project',
      login: 'Sign In',
      register: 'Sign Up',
    },
    landing: {
      badge: 'Your 3D voxel architecture studio',
      heroTitle1: 'Big ideas.',
      heroTitle2: 'Little blocks.',
      heroSubtitle:
        'Turn any floor plan or 3D schematic into interactive layer-by-layer guides. Plan materials, inspect exact measurements, and build stress-free at your own pace.',
      ctaStart: 'Start building',
      ctaHow: 'See how it works',
      stat1Val: '+12,000',
      stat1Label: 'Guided builds',
      stat2Val: 'PT-BR & EN',
      stat2Label: 'Blocks & materials',
      stat3Val: 'Layer by layer',
      stat3Label: 'Spatial precision',
      heroCardTitle: 'Cherry Blossom Cottage',
      heroCardMeta: 'Layer 14 of 28 • 412 blocks remaining',
      heroCardTag: 'Step by step',
      howKicker: 'How it works',
      howTitle: 'From blueprint to final build in 3 simple steps',
      howSubtitle:
        'No messy spreadsheets or constantly paused videos. Everything is crafted to keep you focused on building.',
      step1Title: 'Import your 3D model',
      step1Desc:
        'Upload .schem or .litematic files, or pick from our curated library of architectural blueprints.',
      step1Foot: 'Multiple format support',
      step2Title: 'Review the material list',
      step2Desc:
        'See exact counts for every block type, automatic 64-stack calculations, and technical IDs.',
      step2Foot: 'Automatic chest math',
      step3Title: 'Build layer by layer',
      step3Desc:
        'Isolate floors, orbit the camera freely, and progress step by step with holographic placement guides.',
      step3Foot: 'Zero alignment errors',
      demoKicker: 'Architectural precision',
      demoTitle: 'Every block in its place, with real dimensions',
      demoDesc:
        'Track walls, roofs, and foundations with clear visual progress indicators and exact resource counts.',
      demoWallTitle: 'South Wall Progress',
      demoStageTag: 'Step 2 of 3',
      demoNow: 'Now: Place 18× Oak Planks along the stone brick foundation.',
      demoMaterialsLabel: 'Materials for this step',
      modesKicker: 'Tailored to your playstyle',
      modesTitle: 'Creative or Survival? You choose.',
      modesSubtitle: 'Star Building Assistant adapts to the way you play and build.',
      creativeTitle: 'Creative Mode',
      creativeSub: 'Focus on proportion and aesthetics',
      creativeTag: 'Freeform',
      survivalTitle: 'Survival Mode',
      survivalSub: 'Focus on planning and gathering',
      survivalTag: 'Resource-aware',
      secondScreenKicker: 'Second screen',
      secondScreenTitle: 'Your guide on phone or tablet, without Alt+Tabbing',
      secondScreenDesc:
        'Keep your game fullscreen on your main monitor while checking layers on your phone beside the keyboard.',
      finalCtaTitle: 'Ready to build your next world?',
      finalCtaDesc:
        'Create your free account in seconds, import your first schematic, and enjoy stress-free 3D building.',
      finalCtaBtn1: 'Create free account',
      finalCtaBtn2: 'Explore features',
      footerRights: '© 2026 Star Building Assistant. All rights reserved.',
    },
    projects: {
      studioBadge: 'Creative Studio',
      greeting: 'Hi, Lucas! Ready to build today?',
      subtitle: 'Manage your 3D blueprints, track layers, and resume your builds step by step.',
      activeProjects: 'active projects',
      totalBlocks: 'total blocks',
      searchPlaceholder: 'Search project by name or material...',
      filters: {
        all: 'All',
        inProgress: 'In Progress',
        completed: 'Completed',
        favorites: 'Favorites',
      },
      layer: 'Layer',
      blocks: 'blocks',
      progress: 'Build progress',
      statusInProgress: 'In Progress',
      statusCompleted: 'Completed',
      open3D: 'Open in 3D Space',
      continueBtn: 'Continue',
      newCardTitle: '+ New Project',
      newCardDesc: 'Start from scratch or import a 3D schematic (.schem, .litematic)',
      savedCount: 'saved architectural blueprints',
      importBtn: '+ Import',
    },
    importView: {
      badge: 'Import Assistant',
      title: 'File Import',
      subtitle: 'Load your voxel schematic to generate layer-by-layer 3D instructions.',
      formatGuide: 'Format Guide',
      dropTitle: 'Drag & drop your file here',
      dropSubtitle:
        'Compatible with Litematica, WorldEdit, and MCEdit exports. Fast local browser parsing.',
      selectFile: 'Select File from Computer',
      tip1Title: 'Layer Slicing',
      tip1Desc: 'Automatically converts Y-axis height into easy-to-follow visual steps.',
      tip2Title: 'Material List',
      tip2Desc: 'Exact block counts and textures ready before you place the first block.',
      tip3Title: 'Ready in Seconds',
      tip3Desc: 'Local browser processing keeps your schematics private and instant.',
      previewHeader: 'File Preview',
      readyBadge: 'Ready',
      dimensions: 'Dimensions',
      layers: 'Layers',
      total: 'Total',
      materialsPreview: 'Material Preview',
      topMaterials: 'top types',
      generateBtn: 'Generate 3D Building Space →',
      noModsNote: 'Works as an interactive step-by-step manual, no game mods required.',
      sampleModels: 'Sample blueprints to try',
    },
    workspace: {
      rotate360: 'Rotate Camera',
      isolateLayer: 'Isolate Layer',
      focusMode: 'Focus Mode (Fullscreen)',
      exitFocus: 'Exit Focus Mode',
      stepsTitle: 'Building Steps',
      stepsHint: 'Click a step to focus its blocks in the 3D viewport.',
      currentBadge: 'Current',
      stepMaterials: 'Current step materials',
      typesLabel: 'types',
      layerAxisY: 'Layer (Y Axis)',
      cameraAngle: 'Camera Angle',
      iso: 'Isometric',
      front: 'Front',
      top: 'Top',
      widthLabel: 'Width',
      layerYLabel: 'Layer Y',
      holoActive: 'Holographic Guides Active • Magnetic Snap',
      prevStep: 'Previous',
      nextStep: 'Next',
      completeStep: 'Complete Step ✓',
      hideRoof: 'Hide roof',
      measurements: 'Measures',
      centerModel: 'Center',
      neededMaterial: 'Required material',
      buildModeLabel: 'Build Mode',
      modeLayers: 'By Layers',
      modeParts: 'By Walls & Parts',
      modeLayersShort: 'Layers',
      modePartsShort: 'Walls',
      isolatePart: 'Isolate Part',
      stackParts: 'Stack previous',
      partsTitle: 'Build by Walls & Parts',
      partsHint: 'Pick a wall, exterior area, or decorations only to focus in 3D.',
      partMaterials: 'Materials for this part',
      north: 'Back (N)',
      south: 'Front (S)',
      east: 'Right (E)',
      west: 'Left (W)',
      blocksInPart: 'blocks in this part',
      partProgress: 'Sub-project',
      stageStartShort: '1. Start',
      stageMidShort: '2. Middle',
      stageEndShort: '3. Finish',
      subStagesLabel: 'Part assembly stages',
      seeReadyBtn: 'See finished',
      stageMaterials: 'Materials for this stage',
      finishingBadge: 'Finishing',
      viewIsolatedPart: 'Only this sub-project',
      viewFullBuildProgress: 'Building in full model',
      tagsToggle: 'Side Guide',
      tagFocusBtn: 'View & build this side →',
      tagHintNote: 'Click a side item to focus without covering the 3D.',
      rulerToggle: '3D Ruler',
      rulerWidth: 'Side to side (X)',
      rulerDepth: 'Front–Back (Z)',
      rulerHeight: 'Upward (Y)',
      sideGuideTitle: 'Side Orientation',
      compassFront: 'Front',
      compassBack: 'Back',
      compassLeft: 'Left',
      compassRight: 'Right',
      spaceBoundsTitle: 'Space Measurements',
      lotSpaceLabel: 'Clear lot',
      houseSpaceLabel: 'House footprint',
      nextStepGhost: 'Next step',
      nextStepGhostDesc: 'Hollow continuation squares',
      stackHeightLabel: 'Stack in phase',
      activeHeightLabel: 'Current height',
      restartProject: 'Restart',
      restartProjectTitle: 'Restart project from start',
      scrubProgressLabel: 'Drag to jump to any point in the project',
      bottom: 'Underneath',
      cameraControlOrbit: 'Free Orbit (360°)',
      cameraControlPan: 'Free Move (Pan)',
      activeBlockSpotlight: 'Spotlight block now',
      allBlocksChip: 'All',
      spotlightPerColumn: 'per column',
      spotlightColumns: 'columns',
      spotlightSwitchHint: 'Click a material to spotlight only that block in 3D',
    },
    materials: {
      supplyBadge: 'Supply List',
      title: 'Materials Inventory',
      subtitlePrefix: 'Check exact block counts, technical IDs, and 64-stacks to build',
      creativeMode: 'Creative Mode',
      survivalMode: 'Survival Mode',
      totalBlocks: 'Total Blocks',
      stacksRef: 'Stacks Reference (64)',
      creativeBadge: 'Creative Active',
      creativeTitle: 'Unlimited Access',
      creativeDesc: 'Copy technical IDs for quick search in the creative inventory.',
      survivalBadge: 'Survival Active',
      survivalTitle: 'Gathering Plan',
      survivalDesc: 'Check off gathered blocks and track 64-stacks automatically.',
      searchPlaceholder: 'Search by name or ID (e.g. oak_planks)...',
      allCategories: 'All',
      colBlock: 'Block',
      colId: 'Technical ID',
      colCategory: 'Category',
      colExactQty: 'Exact Count',
      colStacks: 'Stacks (64 blocks)',
      colCollected: 'Survival Tracking',
      collectionProgress: 'Collection progress',
      collectedLabel: 'collected',
      remainingLabel: 'Remaining',
      allCollected: 'All collected!',
      copiedPrefix: 'Copied:',
    },
    settings: {
      title: 'Settings & Preferences',
      subtitle: 'Customize your 3D building experience.',
      freeAccount: 'Free account',
      languageTitle: 'Language',
      languageDesc: 'Choose the interface and material names language.',
      vizTitle: '3D Viewport Preferences',
      holoTitle: 'Holographic guides',
      holoDesc: 'Show translucent outline of the next layer',
      measureTitle: 'Auto measurements',
      measureDesc: 'Display block dimensions on viewport & selection',
      defaultModeTitle: 'Default Inventory Mode',
      defaultModeDesc: 'Sets how the material list is presented.',
      accountTitle: 'Account',
      logout: 'Sign Out',
      updatedToast: 'Preference updated',
    },
  },
};
