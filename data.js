// dados das unidades, promoções, cardápio e pontos
// Gabriel da Maia Leandro | RU: 4959776

const SENHA_GERENCIAL = "1234";

const UNIDADES = [
  { id: "recife", nome: "Recife - Boa Viagem", previsao: "15-20 min" },
  { id: "salvador", nome: "Salvador - Barra", previsao: "20-25 min" },
  { id: "fortaleza", nome: "Fortaleza - Meireles", previsao: "15-20 min" }
];

const PROMOCOES = [
  {
    tag: "Cupom ativo",
    titulo: "10% OFF no seu pedido de hoje",
    texto: "Use o cupom RAIZ10 na Minha Bandeja e aproveite na Tapioca de Carne de Sol e outros pratos.",
    botaoTexto: "Usar cupom RAIZ10",
    acao: "cupom",
    valor: "RAIZ10",
    imagem: "img/tapioca-carne-sol.jpg",
    emoji: "🌮"
  },
  {
    tag: "Pontos Raiz",
    titulo: "Cada R$ 1,00 vale 1 Ponto Raiz",
    texto: "Acumule pontos a cada pedido e troque por Bolo de Rolo, sucos naturais e combos.",
    botaoTexto: "Ver recompensas",
    acao: "navegar",
    valor: "pontos",
    imagem: "img/bolo-de-rolo.jpg",
    emoji: "🍰"
  },
  {
    tag: "Festival Nordestino",
    titulo: "15% OFF com o cupom NORDESTE15",
    texto: "Experimente nosso Cuscuz Recheado com Charque e sobremesas artesanais com desconto.",
    botaoTexto: "Usar cupom NORDESTE15",
    acao: "cupom",
    valor: "NORDESTE15",
    imagem: "img/cuscuz-recheado.jpg",
    emoji: "🌽"
  }
];

const CARDAPIO = [
  {
    id: 1,
    nome: "Tapioca Carne de Sol",
    descricao: "Carne de sol desfiada na manteiga de garrafa com queijo coalho derretido.",
    preco: 24.90,
    categoria: "Lanches",
    destaque: true,
    unidades: ["recife", "salvador", "fortaleza"],
    esgotadoEm: [],
    imagem: "img/tapioca-carne-sol.jpg",
    emoji: "🌮"
  },
  {
    id: 2,
    nome: "Cuscuz Recheado com Charque",
    descricao: "Cuscuz nordestino quentinho recheado com charque acebolada e nata fresca.",
    preco: 22.50,
    categoria: "Lanches",
    destaque: true,
    unidades: ["recife", "salvador", "fortaleza"],
    esgotadoEm: ["fortaleza"],
    imagem: "img/cuscuz-recheado.jpg",
    emoji: "🌽"
  },
  {
    id: 3,
    nome: "Escondidinho de Macaxeira",
    descricao: "Purê cremoso de macaxeira gratinado com carne de sol e queijo coalho.",
    preco: 28.90,
    categoria: "Lanches",
    destaque: true,
    unidades: ["recife", "salvador", "fortaleza"],
    esgotadoEm: ["salvador"],
    imagem: "img/escondidinho.jpg",
    emoji: "🥘"
  },
  {
    id: 4,
    nome: "Acarajé Artesanal no Prato",
    descricao: "Bolinho de feijão-fradinho no azeite de dendê com vatapá, caruru e camarão.",
    preco: 26.00,
    categoria: "Lanches",
    destaque: true,
    unidades: ["salvador"],
    esgotadoEm: [],
    imagem: "img/acaraje.jpg",
    emoji: "🍤"
  },
  {
    id: 5,
    nome: "Baião de Dois Cremoso",
    descricao: "Arroz com feijão-de-corda, queijo coalho em cubos e cheiro-verde.",
    preco: 25.50,
    categoria: "Lanches",
    destaque: false,
    unidades: ["fortaleza", "recife"],
    esgotadoEm: ["recife"],
    imagem: "img/baiao-de-dois.jpg",
    emoji: "🍲"
  },
  {
    id: 6,
    nome: "Sanduíche de Queijo Coalho",
    descricao: "Pão francês crocante com queijo coalho dourado na chapa e melaço de cana.",
    preco: 17.90,
    categoria: "Lanches",
    destaque: false,
    unidades: ["recife", "salvador", "fortaleza"],
    esgotadoEm: ["recife", "fortaleza"],
    imagem: "img/sanduiche-coalho.jpg",
    emoji: "🥪"
  },
  {
    id: 7,
    nome: "Suco de Cajá Natural (300ml)",
    descricao: "Polpa pura de cajá batida na hora, servido bem gelado.",
    preco: 10.00,
    categoria: "Bebidas",
    destaque: true,
    unidades: ["recife", "salvador", "fortaleza"],
    esgotadoEm: [],
    imagem: "img/suco-caja.jpg",
    emoji: "🧃"
  },
  {
    id: 8,
    nome: "Suco de Umbu com Hortelã (300ml)",
    descricao: "Refrescante suco de umbu natural com toque de folhas de hortelã.",
    preco: 11.50,
    categoria: "Bebidas",
    destaque: false,
    unidades: ["recife", "salvador"],
    esgotadoEm: ["salvador"],
    imagem: "img/suco-umbu.jpg",
    emoji: "🥤"
  },
  {
    id: 9,
    nome: "Cajuína Gelada (350ml)",
    descricao: "Tradicional bebida clarificada de caju, sem álcool e sem conservantes.",
    preco: 12.00,
    categoria: "Bebidas",
    destaque: false,
    unidades: ["fortaleza", "recife"],
    esgotadoEm: [],
    imagem: "img/cajuina.jpg",
    emoji: "🍾"
  },
  {
    id: 10,
    nome: "Bolo de Rolo (Fatia)",
    descricao: "Camadas fininhas de massa artesanal recheadas com goiabada derretida.",
    preco: 14.00,
    categoria: "Sobremesas",
    destaque: true,
    unidades: ["recife", "fortaleza"],
    esgotadoEm: [],
    imagem: "img/bolo-de-rolo.jpg",
    emoji: "🍰"
  },
  {
    id: 11,
    nome: "Cartola Nordestina",
    descricao: "Banana frita na manteiga, queijo coalho assado, açúcar e canela.",
    preco: 16.50,
    categoria: "Sobremesas",
    destaque: false,
    unidades: ["recife", "salvador"],
    esgotadoEm: ["recife"],
    imagem: "img/cartola.jpg",
    emoji: "🍌"
  },
  {
    id: 12,
    nome: "Tapioca Caprese Veg",
    descricao: "Tomate seco, manjericão fresco e creme de castanha de caju.",
    preco: 21.00,
    categoria: "Sem Glúten / Veg",
    destaque: false,
    unidades: ["recife", "salvador", "fortaleza"],
    esgotadoEm: [],
    imagem: "img/tapioca-veg.jpg",
    emoji: "🌿"
  },
  {
    id: 13,
    nome: "Cuscuz de Coco com Banana",
    descricao: "Cuscuz doce com leite de coco natural e banana-da-terra grelhada.",
    preco: 18.50,
    categoria: "Sem Glúten / Veg",
    destaque: false,
    unidades: ["recife", "salvador", "fortaleza"],
    esgotadoEm: ["salvador", "fortaleza"],
    imagem: "img/cuscuz-coco.jpg",
    emoji: "🥥"
  },
  {
    id: 14,
    nome: "Combo Sertão Completo",
    descricao: "1 Tapioca Carne de Sol + 1 Suco de Cajá (300ml) + 1 fatia de Bolo de Rolo.",
    preco: 42.90,
    categoria: "Combos",
    destaque: true,
    unidades: ["recife", "fortaleza"],
    esgotadoEm: [],
    imagem: "img/tapioca-carne-sol.jpg",
    emoji: "🍽️"
  },
  {
    id: 15,
    nome: "Combo Café da Manhã Raiz",
    descricao: "1 Cuscuz Recheado com Charque + 1 Suco Natural à escolha da unidade.",
    preco: 29.90,
    categoria: "Combos",
    destaque: false,
    unidades: ["recife", "salvador", "fortaleza"],
    esgotadoEm: [],
    imagem: "img/cuscuz-recheado.jpg",
    emoji: "☀️"
  }
];

const CUPONS = {
  "RAIZ10": 0.10,
  "NORDESTE15": 0.15
};

const RECOMPENSAS = [
  { id: "r1", nome: "Suco de Cajá (300ml)", pontos: 50, emoji: "🧃" },
  { id: "r2", nome: "Bolo de Rolo (Fatia)", pontos: 80, emoji: "🍰" },
  { id: "r3", nome: "Combo Nordestino", pontos: 150, emoji: "🍽️" }
];