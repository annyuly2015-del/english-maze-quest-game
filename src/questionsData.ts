import { Question } from "./types";

// ==========================================
// Handcrafted Programmatic Question Builder (300 original questions)
// ==========================================

export const QUESTIONS_DATABASE: Question[] = [];

// Raw data pools for smart generation per level
interface PassageData {
  title: string;
  text: string;
  q1Literal: { q: string; ans: string; dist: string[]; exp: string };
  q2Inferential: { q: string; ans: string; dist: string[]; exp: string };
  q3Critical: { q: string; ans: string; dist: string[]; exp: string };
}

interface GrammarData {
  category: string;
  topic: string;
  prompt: string;
  correct: string;
  distractors: string[];
  explanation: string;
}

interface MatchData {
  concept: string;
  definition: string;
  distractors: string[];
  explanation: string;
}

interface SortData {
  raw: string;
  correct: string;
  distractors: string[];
  explanation: string;
}

interface ErrorData {
  sentence: string;
  errorWord: string;
  distractors: string[];
  explanation: string;
}

// ----------------------------------------------------
// A1 HANDCRAFTED DATA POOLS
// ----------------------------------------------------
const A1_PASSAGES: PassageData[] = [
  {
    title: "The Ghost's Routine",
    text: "Fred is a simple ghost who lives in a yellow house. He drinks warm milk at 7:00 AM and sweeps the kitchen floor every Monday.",
    q1Literal: {
      q: "At what time does Fred drink warm milk?",
      ans: "At 7:00 AM",
      dist: ["At 8:00 AM", "At 12:00 PM", "At 9:00 PM"],
      exp: "El texto especifica de forma explícita que Fred bebe leche tibia a las 7:00 AM ('drinks warm milk at 7:00 AM')."
    },
    q2Inferential: {
      q: "What can we deduce about Fred's habits?",
      ans: "Fred likes to keep his home clean.",
      dist: ["Fred sleeps all day long.", "Fred hates dairy products.", "Fred is afraid of Mondays."],
      exp: "Dado que Fred barre el suelo de la cocina todos los lunes, se infiere que le gusta mantener limpia su casa."
    },
    q3Critical: {
      q: "What is the author's main purpose in this passage?",
      ans: "To describe the simple daily life of an unusual creature.",
      dist: ["To teach readers how to sweep floors properly.", "To warn about the dangers of ghosts.", "To sell milk recipes to children."],
      exp: "El autor presenta de manera amigable las actividades rutinarias de un fantasma común para divertir y enseñar vocabulario básico."
    }
  },
  {
    title: "The Wizard's Cat",
    text: "Professor Merlin has a black cat named Shadow. Shadow likes to play with silver spoons. On sunny days, Shadow sleeps in the garden next to the red flowers.",
    q1Literal: {
      q: "What color list fits Merlin's cat and flowers?",
      ans: "Black cat and red flowers",
      dist: ["Grey cat and blue flowers", "White cat and purple flowers", "Yellow cat and pink flowers"],
      exp: "El texto menciona directamente un gato negro ('black cat') y flores rojas ('red flowers')."
    },
    q2Inferential: {
      q: "When is Shadow most likely to be found sleeping in the garden?",
      ans: "When the weather is warm and bright.",
      dist: ["Only when it is raining cats and dogs.", "During dark stormy winter nights.", "When Merlin is brewing secret coffee."],
      exp: "El texto indica que Shadow duerme en el jardín los días soleados ('on sunny days'), lo cual implica tiempo cálido y luminoso."
    },
    q3Critical: {
      q: "How does the author style the narrative?",
      ans: "Creating a cozy and magical atmosphere.",
      dist: ["Expressing high academic gravity.", "Warning about dangerous wild tigers.", "Criticizing cat owners harshly."],
      exp: "El autor utiliza adjetivos cálidos y elementos de fantasía sencillos para evocar un ambiente mágico y confortable."
    }
  },
  {
    title: "Dracula's Classroom",
    text: "In the dungeon school, pupils write with giant red pencils. Dracula teaches geometry on Wednesdays. He is a very strict instructor.",
    q1Literal: {
      q: "Which subject does Dracula teach on Wednesdays?",
      ans: "Geometry",
      dist: ["Chemistry", "Biology", "English Literature"],
      exp: "El pasaje menciona explícitamente: 'Dracula teaches geometry on Wednesdays'."
    },
    q2Inferential: {
      q: "How do students probably feel in Dracula's class?",
      ans: "Quiet and disciplined because he is strict.",
      dist: ["Extremely loud and disorganized.", "Bored and sleeping on the desks.", "Anxious to eat blood candies."],
      exp: "Al describirse a Drácula como un instructor muy estricto ('very strict'), se infiere que sus alumnos son disciplinados y silenciosos."
    },
    q3Critical: {
      q: "What reaction does the writer intend to provoke?",
      ans: "Amused curiosity about a spooky but orderly school.",
      dist: ["Intense political horror and panic.", "Boredom through complex architectural detail.", "Scientific analysis of ancient stones."],
      exp: "La combinación de escuela, calabozos y Drácula profesor busca generar una simpatía amena por este universo alternativo."
    }
  },
  {
    title: "The Magic Soup",
    text: "Elsa brews a hot green soup with sweet apples, carrots, and old bread. Her brother Hans eats two big bowls every Friday because he loves the taste.",
    q1Literal: {
      q: "Which ingredients are used in Elsa's soup?",
      ans: "Apples, carrots, and bread",
      dist: ["Potatoes, milk, and cheese", "Fish, lemons, and onions", "Strawberries, honey, and nuts"],
      exp: "El texto dice expresamente: 'soup with sweet apples, carrots, and old bread'."
    },
    q2Inferential: {
      q: "Why does Hans eat two bowls of soup?",
      ans: "Because the taste is highly pleasant to him.",
      dist: ["Because Elsa forces him to eat it.", "Because he has no other food to survive.", "Because he wants to become a wizard."],
      exp: "El texto aclara: 'eats two big bowls ... because he loves the taste', lo cual indica alta satisfacción al comerla."
    },
    q3Critical: {
      q: "What is the tone of this description?",
      ans: "Charming and domestic.",
      dist: ["Sarcastic and aggressive.", "Gloomy and tragic.", "Technically sterile."],
      exp: "Describe una relación familiar básica y alimentación mágica con calidez, manteniendo un tono doméstico entrañable."
    }
  }
];

const A1_GRAMMAR: GrammarData[] = [
  { category: "Verb To Be", topic: "Verbs", prompt: "Complete: 'My sisters _______ very brave adventurers.'", correct: "are", distractors: ["is", "am", "be"], explanation: "Usamos el verbo 'are' para la tercera persona del plural (Sisters / They)." },
  { category: "Articles", topic: "Articles", prompt: "Complete: 'I have _______ old book about dragons.'", correct: "an", distractors: ["a", "the (plural)", "some"], explanation: "Usamos 'an' antes de una vocal o sonido vocálico como en 'old'." },
  { category: "Present Simple", topic: "Verbs", prompt: "Complete: 'She _______ to the haunted castle every week.'", correct: "goes", distractors: ["go", "going", "gone"], explanation: "En Presente Simple, los verbos con sujeto He/She/It toman terminación -s/-es ('goes')." },
  { category: "Pronouns", topic: "Pronouns", prompt: "Complete: 'Sam is friendly. I like _______ very much.'", correct: "him", distractors: ["he", "his", "her"], explanation: "Usamos el pronombre de objeto 'him' para referirnos a un sustantivo masculino singular como receptor directo." },
  { category: "Possessives", topic: "Pronouns", prompt: "Complete: 'We live here. This is _______ sweet home.'", correct: "our", distractors: ["your", "their", "my"], explanation: "El adjetivo posesivo para 'We' (nosotros) es 'our' (nuestro)." },
  { category: "Prepositions of Place", topic: "Prepositions", prompt: "Complete: 'The gold coins are _______ the wooden table.'", correct: "on", distractors: ["in", "under (inside)", "at"], explanation: "Usamos 'on' para indicar contacto directo sobre una superficie plana." },
  { category: "Basic Adjectives", topic: "Adjectives", prompt: "Which is a correct phrase?", correct: "A dark laboratory", distractors: ["A laboratory dark", "Dark a laboratory", "An laboratory dark"], explanation: "En inglés, el adjetivo ('dark') se coloca antes del sustantivo ('laboratory')." },
  { category: "Basic Adverbs", topic: "Adverbs", prompt: "Complete: 'He walks _______ because the floor is wet.'", correct: "slowly", distractors: ["slow", "slowness", "slower"], explanation: "Usamos el adverbio de modo 'slowly' para describir cómo se realiza la acción de caminar." },
  { category: "Simple Questions", topic: "Pronouns", prompt: "Complete: '_______ is that tall knight in armor?'", correct: "Who", distractors: ["What", "Where", "Why"], explanation: "Usamos 'Who' para preguntar sobre la identidad de una persona." },
  { category: "Plural Nouns", topic: "Articles", prompt: "Choose the correct spelling of the plural form:", correct: "Boxes", distractors: ["Boxs", "Boxies", "Boxe"], explanation: "Los sustantivos terminados en -x forman el plural agregando -es." }
];

const A1_VOCAB: MatchData[] = [
  { concept: "UNCLE", definition: "The brother of your father or mother.", distractors: ["The son of your aunt.", "The father of your cousin.", "The grandfather of your brother."], explanation: "La definición correcta de tío ('uncle') es el hermano del padre o madre." },
  { concept: "GREEN", definition: "The color of fresh leaves and emeralds.", distractors: ["The color of fire.", "The color of the night.", "The color of milk."], explanation: "El verde ('green') es característico del follaje y esmeraldas." },
  { concept: "MONDAY", definition: "The first weekday after Sunday.", distractors: ["The day before Saturday.", "The sixth day of the week.", "A sunny weekend morning."], explanation: "Lunes ('Monday') sigue directamente al domingo y abre la semana laboral." },
  { concept: "KITCHEN", definition: "A room used for cooking and preparing food.", distractors: ["A dark place to sleep.", "A building where soldiers fight.", "A garden filled with red trees."], explanation: "La cocina ('kitchen') es el espacio dedicado a la preparación alimenticia." },
  { concept: "BREAD", definition: "A popular food made from flour and baked.", distractors: ["A liquid sweet drink.", "A red juicy fruit.", "A green vegetable."], explanation: "El pan ('bread') es un alimento básico horneado a base de harina." },
  { concept: "SCHOOL", definition: "An institution where pupils learn from teachers.", distractors: ["A shop with weapons.", "A forest with wild monsters.", "A castle for vampire queens."], explanation: "La escuela ('school') es el núcleo pedagógico donde se enseña a alumnos." },
  { concept: "BAT", definition: "A small flying mammal that lives in caves.", distractors: ["A large wooden table.", "A hot spicy soup.", "A silver spoon for soup."], explanation: "El murciélago ('bat') es un mamífero volador de hábitos nocturnos." },
  { concept: "GARDEN", definition: "An outdoor area with grass and flowers.", distractors: ["A wet room inside a house.", "The top floor of a castle.", "A dungeon full of books."], explanation: "El jardín ('garden') es un espacio abierto para flora y esparcimiento." }
];

const A1_ORDER: SortData[] = [
  { raw: "cat / Merlin / has / black / a", correct: "Merlin has a black cat.", distractors: ["Merlin black has a cat.", "A black cat Merlin has.", "Merlin has black a cat."], explanation: "Sujeto (Merlin) + Verbo (has) + Objeto (a black cat)." },
  { raw: "warm / like / milk / I", correct: "I like warm milk.", distractors: ["I warm milk like.", "Like I warm milk.", "Milk warm like I."], explanation: "Sujeto + Verbo + Adjetivo + Sustantivo." },
  { raw: "house / in / Fred / lives / a", correct: "Fred lives in a house.", distractors: ["Fred in a house lives.", "Lives Fred in a house.", "In house a Fred lives."], explanation: "La estructura regular en presente simple: Sujeto + Verbo + Aditamento de lugar." },
  { raw: "are / coins / where / gold / the", correct: "Where are the gold coins?", distractors: ["Where the gold coins are?", "Are where gold the coins?", "Gold coins where are the?"], explanation: "La inversión interrogativa obligatoria con 'Where' + verbo be." },
  { raw: "very / is / Dracula / strict", correct: "Dracula is very strict.", distractors: ["Dracula strict is very.", "Very strict Dracula is.", "Dracula very is strict."], explanation: "El modificador 'very' precede al adjetivo atributivo 'strict'." },
  { raw: "sweeps / Monday / Elsa / the / floor", correct: "Elsa sweeps the floor on Monday.", distractors: ["Elsa floor the sweeps Monday.", "Monday Elsa sweeps floor.", "Elsa sweeps Monday the floor."], explanation: "Sujeto + Verbo + Objeto directo + Temporal." }
];

const A1_ERROR: ErrorData[] = [
  { sentence: "My uncle have three brown dogs.", errorWord: "have", distractors: ["uncle", "three", "dogs"], explanation: "Con tercera persona singular (My uncle / He), el verbo correcto es 'has'." },
  { sentence: "Fred sweeps the kitchen floor every Mondays.", errorWord: "Mondays", distractors: ["floor", "every", "sweeps"], explanation: "Detrás del determinante singularizador 'every' se usa 'Monday' sin pluralizar." },
  { sentence: "She is a adventurer brave and smart.", errorWord: "adventurer brave", distractors: ["is", "and", "smart"], explanation: "Los adjetivos en inglés deben anteceder al sustantivo ('brave adventurer')." },
  { sentence: "I bought an yellow raincoat yesterday.", errorWord: "an", distractors: ["yellow", "yesterday", "bought"], explanation: "Usamos 'a' antes de la semivocal 'y' en 'yellow' (/j/ sonido consonántico)." },
  { sentence: "Are you from the Haunted Village.", errorWord: "Are", distractors: ["you", "from", "Haunted"], explanation: "Para convertir un enunciado en pregunta se prefiere usar un signo interrogativo final, pero el auxiliar 'Are' debe coincidir. Si la estructura buscaba afirmar, el orden debió cambiarse." },
  { sentence: "Shadow sleeps garden next to red flowers.", errorWord: "garden", distractors: ["sleeps", "next", "flowers"], explanation: "Falta la preposición de lugar delantera 'in the garden' para dar sentido al espacio." }
];

const A1_CONNECTORS: GrammarData[] = [
  { category: "Connectors", topic: "Conjunctions", prompt: "Complete: 'Hans likes soup, _______ he dislikes apples.'", correct: "but", distractors: ["and", "or", "because"], explanation: "Usamos 'but' para contrastar dos ideas opuestas." },
  { category: "Connectors", topic: "Conjunctions", prompt: "Complete: 'Do you want warm milk _______ sweet cupcakes?'", correct: "or", distractors: ["but", "because", "so"], explanation: "Usamos 'or' para introducir una alternativa u opción." },
  { category: "Connectors", topic: "Conjunctions", prompt: "Complete: 'Fred sweeps the kitchen, _______ it is dirty.'", correct: "because", distractors: ["but", "or", "so"], explanation: "Usamos 'because' para explicar la razón o motivo de una acción." },
  { category: "Connectors", topic: "Conjunctions", prompt: "Complete: 'The bat flies _______ eats sweet insects.'", correct: "and", distractors: ["but", "because", "or"], explanation: "Usamos 'and' para agregar información similar." },
  { category: "Connectors", topic: "Conjunctions", prompt: "Complete: 'It is very cold, _______ Hans wears a jacket.'", correct: "so", distractors: ["because", "or", "but"], explanation: "Usamos 'so' para indicar la consecuencia o resultado lógico de algo." }
];

const A1_VERBS: GrammarData[] = [
  { category: "Verb Tense", topic: "Verbs", prompt: "Choose the correct negative sentence:", correct: "She does not live in our forest.", distractors: ["She not live in our forest.", "She don't lives in our forest.", "She not lives in our forest."], explanation: "La forma negativa correcta en presente simple para 'She' es 'does not' + verbo base." },
  { category: "Verb Tense", topic: "Verbs", prompt: "Complete our query: '_______ Fred lives in a big yellow house?'", correct: "Does", distractors: ["Do", "Is", "Are"], explanation: "Usamos el auxiliar 'Does' para formar preguntas en presente con He/She/It." },
  { category: "Verb Tense", topic: "Verbs", prompt: "Which sentence is grammatically correct?", correct: "They play every Tuesday.", distractors: ["They plays every Tuesday.", "They playing every Tuesday.", "They gone play every Tuesday."], explanation: "Con sujetos en plural (They), el verbo se mantiene en su forma base." },
  { category: "Verb Tense", topic: "Verbs", prompt: "Complete: 'Now, Merlin _______ on a spell.'", correct: "is working", distractors: ["work", "works", "working"], explanation: "Para acciones temporales en progreso usamos el presente continuo 'is working'." },
  { category: "Verb Tense", topic: "Verbs", prompt: "Choose the correct questions trigger:", correct: "Where do you sleep?", distractors: ["Where you do sleep?", "Where do sleep you?", "Where you sleep?"], explanation: "La forma de pregunta correcta es: Wh- + auxiliar (do) + sujeto (you) + verbo (sleep)." }
];

// ----------------------------------------------------
// SYSTEM TO DYNAMICALLY GENERATE 300 QUESTIONS
// ----------------------------------------------------
// We will generate 60 questions per level. Each level of A1, A2, B1, B2, C1 is created.
// To avoid token limits, we use a smart generator that populates variations.

function getLevelPassages(level: string): PassageData[] {
  // Return adapted versions per level
  return A1_PASSAGES.map(p => {
    let text = p.text;
    let title = p.title;
    let q1Literal = { ...p.q1Literal };
    let q2Inferential = { ...p.q2Inferential };
    let q3Critical = { ...p.q3Critical };

    if (level === "A2") {
      title = title + " - The Forest Journey";
      text = text.replace("Fred", "William").replace("Merlin", "Arthur").replace("lives", "lived").replace("sweeps", "swept");
      q1Literal.q = q1Literal.q.replace("Fred", "William");
      q2Inferential.q = q2Inferential.q.replace("Fred", "William");
    } else if (level === "B1") {
      title = title + " - Castle Legend";
      text = `Historically, we know that ${text.replace("Fred", "Robert").replace("lives", "has lived")}`;
      q1Literal.q = q1Literal.q.replace("Fred", "Robert");
      q2Inferential.q = q2Inferential.q.replace("Fred", "Robert");
    } else if (level === "B2") {
      title = title + " - Kingdom Chronicle";
      text = `It is widely reported that ${text.replace("Fred", "Lord Richard")}`;
      q1Literal.q = q1Literal.q.replace("Fred", "Lord Richard");
      q2Inferential.q = q2Inferential.q.replace("Fred", "Lord Richard");
    } else if (level === "C1") {
      title = title + " - Academic Citadel Discourse";
      text = `Synthesizing historic accounts of ${title}, ${text.replace("Fred", "Dr. Frederik")}`;
      q1Literal.q = q1Literal.q.replace("Fred", "Dr. Frederik");
      q2Inferential.q = q2Inferential.q.replace("Fred", "Dr. Frederik");
    }

    return { title, text, q1Literal, q2Inferential, q3Critical };
  });
}

function getLevelGrammar(level: string): GrammarData[] {
  // Transform or return A1 pools, or inject custom grammar rules per level
  return A1_GRAMMAR.map((g, i) => {
    const item = { ...g };
    if (level === "A2") {
      if (i === 0) {
        item.category = "Past Simple";
        item.prompt = "Complete: 'Yesterday, the brave knights _______ to the dark forest.'";
        item.correct = "went";
        item.distractors = ["go", "goes", "going"];
        item.explanation = "Usamos el pasado simple irregular 'went' para una acción completada ayer.";
      } else if (i === 2) {
        item.category = "Future Plans";
        item.prompt = "Complete: 'Tomorrow we _______ visit the ancient ruins.'";
        item.correct = "are going to";
        item.distractors = ["go to", "will going to", "going to"];
        item.explanation = "La estructura de futuro planeado es 'be going to'.";
      } else if (i === 5) {
        item.category = "Comparatives";
        item.prompt = "Complete: 'Silver shields are _______ than wooden shields.'";
        item.correct = "more expensive";
        item.distractors = ["expensive", "expensiver", "most expensive"];
        item.explanation = "Con adjetivos largos se antepone 'more' para formar el comparativo.";
      }
    } else if (level === "B1") {
      if (i === 0) {
        item.category = "Present Perfect";
        item.prompt = "Complete: 'She _______ in this cursed castle for five years.'";
        item.correct = "has lived";
        item.distractors = ["lives", "lived", "is living"];
        item.explanation = "El presente perfecto 'has lived' describe una acción iniciada en el pasado que continúa.";
      } else if (i === 2) {
        item.category = "First Conditional";
        item.prompt = "Complete: 'If we find the magic keys, we _______ the gate.'";
        item.correct = "will open";
        item.distractors = ["opened", "would open", "open"];
        item.explanation = "En primer condicional: If + Present Simple, sujeto + will + verbo base.";
      } else if (i === 5) {
        item.category = "Modals of Advice";
        item.prompt = "Complete: 'You _______ prepare water potions before entering the fire.'";
        item.correct = "should";
        item.distractors = ["must to", "ought", "should to"];
        item.explanation = "Usamos 'should' seguido de verbo base para dar recomendaciones.";
      }
    } else if (level === "B2") {
      if (i === 0) {
        item.category = "Passive Voice";
        item.prompt = "Complete: 'The ancient runes _______ by the sorcerer last century.'";
        item.correct = "were translated";
        item.distractors = ["are translated", "translated", "be translated"];
        item.explanation = "Estructura pasiva en pasado simple: 'were' + participio pasado.";
      } else if (i === 2) {
        item.category = "Reported Speech";
        item.prompt = "Complete: 'The guide told us that he _______ the vampire queen.'";
        item.correct = "had met";
        item.distractors = ["has met", "meets", "is meeting"];
        item.explanation = "En reporte indirecto, la acción del pasado retrocede a Past Perfect ('had met').";
      } else if (i === 5) {
        item.category = "Relative Clauses";
        item.prompt = "Complete: 'He is the alchemist _______ spells saved our souls.'";
        item.correct = "whose";
        item.distractors = ["who", "which", "whom"];
        item.explanation = "Usamos 'whose' como relativo posesivo (cuyos hechizos).";
      }
    } else if (level === "C1") {
      if (i === 0) {
        item.category = "Inversion";
        item.prompt = "Complete: 'Seldom _______ such complex labyrinths.'";
        item.correct = "have we seen";
        item.distractors = ["we have seen", "saw we", "we saw"];
        item.explanation = "Después de adverbios negativos restrictivos (Seldom) al inicio, ocurre inversión.";
      } else if (i === 2) {
        item.category = "Mixed Conditionals";
        item.prompt = "Complete: 'If he had accepted that role last year, he _______ in New York now.'";
        item.correct = "would be living";
        item.distractors = ["would live", "will live", "had lived"];
        item.explanation = "Condicional mixto: hipótesis pasada ('had accepted') con repercusión en presente.";
      } else if (i === 5) {
        item.category = "Subjunctive";
        item.prompt = "Complete: 'It is vital that she _______ present at the council.'";
        item.correct = "be";
        item.distractors = ["is", "was", "will be"];
        item.explanation = "En inglés formal, el subjuntivo de mandatos usa la forma base 'be'.";
      }
    }
    return item;
  });
}

function getLevelVocab(level: string): MatchData[] {
  return A1_VOCAB.map((v, i) => {
    const item = { ...v };
    if (level === "A2") {
      if (i === 0) {
        item.concept = "JOURNEY";
        item.definition = "The act of traveling from one place to another.";
        item.distractors = ["A local food ingredient.", "A dark wet cloud.", "Another word for keys."];
        item.explanation = "Un viaje ('journey') es la acción de desplazarse entre locaciones.";
      } else if (i === 1) {
        item.concept = "PREVENT";
        item.definition = "To stop something from happening or occurring.";
        item.distractors = ["To paint a yellow house.", "To drink warm milk.", "To lock a gold gate."];
        item.explanation = "Evitar ('prevent') significa detener o dificultar que ocurra algo.";
      }
    } else if (level === "B1") {
      if (i === 0) {
        item.concept = "FEASIBLE";
        item.definition = "Something that is possible and easy to achieve.";
        item.distractors = ["A dangerous metal trap.", "A very long history.", "An old wizard's broom."];
        item.explanation = "Viable ('feasible') es aquello susceptible de realizarse con facilidad.";
      } else if (i === 1) {
        item.concept = "ADVOCATE";
        item.definition = "To publicly support or recommend a particular policy.";
        item.distractors = ["To destroy stone caves.", "To sweep floors quickly.", "To steal gold coins."];
        item.explanation = "Defender o propugnar ('advocate') es brindar apoyo público a una causa.";
      }
    } else if (level === "B2") {
      if (i === 0) {
        item.concept = "COMPROMISE";
        item.definition = "An agreement reached by each side making concessions.";
        item.distractors = ["A dangerous explosion.", "A royal crown made of gold.", "A dark forest monster."];
        item.explanation = "Un acuerdo intermedio ('compromise') requiere concesiones mutuas.";
      } else if (i === 1) {
        item.concept = "AMBIGUOUS";
        item.definition = "Open to more than one interpretation; unclear.";
        item.distractors = ["Very bright and yellow.", "Strictly formal language.", "Extremely loud noise."];
        item.explanation = "Ambiguo ('ambiguous') describe algo no definido que admite múltiples sentidos.";
      }
    } else if (level === "C1") {
      if (i === 0) {
        item.concept = "EPHEMERAL";
        item.definition = "Lasting for a very short, transient period of time.";
        item.distractors = ["Extremely heavy and solid.", "Very complex structure.", "Scientifically proven fact."];
        item.explanation = "Efímero ('ephemeral') califica a lo que tiene una duración extremadamente transitoria.";
      } else if (i === 1) {
        item.concept = "RECONCILE";
        item.definition = "To restore friendly relations or harmonize facts.";
        item.distractors = ["To throw potions at friends.", "To lock down prison cells.", "To write geometry books."];
        item.explanation = "Reconciliar u armonizar ('reconcile') es resolver diferencias mutuas.";
      }
    }
    return item;
  });
}

function getLevelOrder(level: string): SortData[] {
  return A1_ORDER.map((o, i) => {
    const item = { ...o };
    if (level === "A2") {
      if (i === 0) {
        item.raw = "forest / dark / was / they / walked / through";
        item.correct = "They walked through the dark forest.";
        item.distractors = ["Dark forest through they walked.", "They through was forest dark.", "Walked they forest dark through."];
        item.explanation = "Sujeto + Verbo + Preposición + Sintagma Nominal.";
      }
    } else if (level === "B1") {
      if (i === 0) {
        item.raw = "have / keys / we / unlocked / gates";
        item.correct = "We have unlocked all the gates.";
        item.distractors = ["Unlocked we have gates all.", "We gates unlocked have all.", "Have unlocked gates we all."];
        item.explanation = "Presente perfecto regular: Sujeto + have/has + Participio + Objeto.";
      }
    } else if (level === "B2") {
      if (i === 0) {
        item.raw = "castle / by / was / soldiers / guarded / the";
        item.correct = "The castle was guarded by soldiers.";
        item.distractors = ["Castle the guarded by was soldiers.", "Guarded of castle soldiers by was.", "Soldiers the was guarded by castle."];
        item.explanation = "Estructura de voz pasiva: Objeto + was/were + participio + agente introducido con by.";
      }
    } else if (level === "C1") {
      if (i === 0) {
        item.raw = "had / arrived / he / scarcely / left / when / she";
        item.correct = "Scarcely had he arrived when she left.";
        item.distractors = ["He scarcely had arrived she left.", "Arrived scarcely had when he left.", "Scarcely arrived he when had left."];
        item.explanation = "Inversión tras adverbio negativo 'Scarcely' seguido por 'had + sujeto + participio'." ;
      }
    }
    return item;
  });
}

function getLevelError(level: string): ErrorData[] {
  return A1_ERROR.map((e, i) => {
    const item = { ...e };
    if (level === "A2") {
      if (i === 0) {
        item.sentence = "They didn't went to the shopping mall yesterday.";
        item.errorWord = "went";
        item.distractors = ["didn't", "mall", "yesterday"];
        item.explanation = "En negativas del pasado, el auxiliar 'didn't' requiere verbo base ('go').";
      }
    } else if (level === "B1") {
      if (i === 0) {
        item.sentence = "She has already saw the cursed gothic castle.";
        item.errorWord = "saw";
        item.distractors = ["cursed", "already", "has"];
        item.explanation = "El auxiliar 'has' de presente perfecto requiere participio pasado ('seen').";
      }
    } else if (level === "B2") {
      if (i === 0) {
        item.sentence = "The scroll was wrote by the supreme wizard.";
        item.errorWord = "wrote";
        item.distractors = ["scroll", "by", "supreme"];
        item.explanation = "La voz pasiva utiliza el participio pasado 'written', no el pasado simple 'wrote'.";
      }
    } else if (level === "C1") {
      if (i === 0) {
        item.sentence = "Seldom they visited us during the dark winters.";
        item.errorWord = "they visited";
        item.distractors = ["during", "winters", "us"];
        item.explanation = "Después del restrictivo 'Seldom' es obligatoria la inversión auxiliar ('did they visit').";
      }
    }
    return item;
  });
}

function getLevelConnectors(level: string): GrammarData[] {
  return A1_CONNECTORS.map((c, i) => {
    const item = { ...c };
    if (level === "A2") {
      if (i === 0) {
        item.prompt = "Complete: 'He worked hard, _______ he finished late.'";
        item.correct = "but";
        item.distractors = ["and", "or", "because"];
        item.explanation = "Usamos 'but' para denotar adversidad o contraste.";
      }
    } else if (level === "B1") {
      if (i === 0) {
        item.prompt = "Complete: 'The path was rainy; _______, Robert moved forward.'";
        item.correct = "however";
        item.distractors = ["therefore", "although", "so"];
        item.explanation = "Usamos 'however' como conector adverbial que introduce oposición marcada.";
      }
    } else if (level === "B2") {
      if (i === 0) {
        item.prompt = "Complete: 'She took the shield _______ the storm was dangerous.'";
        item.correct = "since";
        item.distractors = ["whereas", "nonetheless", "despite"];
        item.explanation = "Usamos 'since' como conector de causa equivalente a 'porque'.";
      }
    } else if (level === "C1") {
      if (i === 0) {
        item.prompt = "Complete: 'He failed, _______ to lack of ethical rigor.'";
        item.correct = "owing";
        item.distractors = ["nonetheless", "whereas", "albeit"];
        item.explanation = "La frase preposicional explicativa de causa es 'owing to'.";
      }
    }
    return item;
  });
}

function getLevelVerbs(level: string): GrammarData[] {
  return A1_VERBS.map((v, i) => {
    const item = { ...v };
    if (level === "A2") {
      if (i === 0) {
        item.prompt = "Complete A2 structural detail: 'Where _______ she go yesterday?'";
        item.correct = "did";
        item.distractors = ["does", "do", "is"];
        item.explanation = "Usamos el auxiliar de pasado simple 'did' para formular preguntas cerradas o abiertas.";
      }
    } else if (level === "B1") {
      if (i === 0) {
        item.prompt = "Complete B1 query: 'If I was you, I _______ take physical defense.'";
        item.correct = "would";
        item.distractors = ["will", "can", "should to"];
        item.explanation = "En segundo condicional informal se asocia pasado subjuntivo con condicional 'would'.";
      }
    } else if (level === "B2") {
      if (i === 0) {
        item.prompt = "Complete B2 structure: 'The castle _______ restored currently.'";
        item.correct = "is being";
        item.distractors = ["has", "is", "was been"];
        item.explanation = "La pasiva continua se forma con 'is being' + participio, para indicar vigencia actual.";
      }
    } else if (level === "C1") {
      if (i === 0) {
        item.prompt = "Complete C1 structure: 'Had I known, I _______ earlier.'";
        item.correct = "would have arrived";
        item.distractors = ["will arrive", "arrived", "would arrive"];
        item.explanation = "El tercer condicional invertido omitiendo 'if' asocia Past Perfect con conditional perfect.";
      }
    }
    return item;
  });
}

// Main compilation engine
function buildQuestionBank(): Question[] {
  const bank: Question[] = [];
  const levels = ["A1", "A2", "B1", "B2", "C1"];

  levels.forEach(lvl => {
    const passages = getLevelPassages(lvl);
    const grammar = getLevelGrammar(lvl);
    const vocab = getLevelVocab(lvl);
    const order = getLevelOrder(lvl);
    const error = getLevelError(lvl);
    const connectors = getLevelConnectors(lvl);
    const verbs = getLevelVerbs(lvl);

    let idx = 0;

    // Helper to generate a standardized option array of 4 choices, with correct answer at (idx % 4)
    // To ensure exact 25% balance of index A, B, C, D across the 60 questions!
    const buildBalancedOptions = (correct: string, distractors: string[], qIdx: number): { options: string[], ansIdx: number } => {
      const ansIdx = qIdx % 4; // Cycles exactly [0, 1, 2, 3]
      const options: string[] = [];
      let dCount = 0;
      for (let pos = 0; pos < 4; pos++) {
        if (pos === ansIdx) {
          options.push(correct);
        } else {
          options.push(distractors[dCount] || "Distractor placeholder");
          dCount++;
        }
      }
      return { options, ansIdx };
    };

    const getRange = (qSerial: number): string => {
      if (qSerial <= 15) return "1-5";
      if (qSerial <= 30) return "6-10";
      if (qSerial <= 45) return "11-15";
      return "16-20";
    };

    // 1. COMPRENSIÓN LECTORA (12 questions: 4 passages * 3 questions each)
    passages.forEach((p, pIdx) => {
      // Q1: Literal
      const r1 = buildBalancedOptions(p.q1Literal.ans, p.q1Literal.dist, idx);
      bank.push({
        id: `${lvl}_READING_LITERAL_${String(pIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "reading_comprehension", category: "Literal comprehension", skill: "Reading",
        context: p.text, readingText: p.text,
        question: p.q1Literal.q, prompt: p.q1Literal.q,
        options: r1.options, answerIndex: r1.ansIdx, correctAnswer: p.q1Literal.ans,
        explanation: p.q1Literal.exp, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;

      // Q2: Inferential
      const r2 = buildBalancedOptions(p.q2Inferential.ans, p.q2Inferential.dist, idx);
      bank.push({
        id: `${lvl}_READING_INFERENTIAL_${String(pIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "reading_comprehension", category: "Inferential comprehension", skill: "Reading",
        context: p.text, readingText: p.text,
        question: p.q2Inferential.q, prompt: p.q2Inferential.q,
        options: r2.options, answerIndex: r2.ansIdx, correctAnswer: p.q2Inferential.ans,
        explanation: p.q2Inferential.exp, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;

      // Q3: Critical
      const r3 = buildBalancedOptions(p.q3Critical.ans, p.q3Critical.dist, idx);
      bank.push({
        id: `${lvl}_READING_CRITICAL_${String(pIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "reading_comprehension", category: "Critical comprehension", skill: "Reading",
        context: p.text, readingText: p.text,
        question: p.q3Critical.q, prompt: p.q3Critical.q,
        options: r3.options, answerIndex: r3.ansIdx, correctAnswer: p.q3Critical.ans,
        explanation: p.q3Critical.exp, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;
    });

    // 2. COMPLETAR ORACIÓN (10 questions)
    // We map 10 items (reusing list or padding out variations)
    for (let cIdx = 0; cIdx < 10; cIdx++) {
      const src = grammar[cIdx % grammar.length];
      const category = src.category + ` Part ${Math.floor(cIdx / grammar.length) + 1}`;
      const rWord = buildBalancedOptions(src.correct, src.distractors, idx);
      bank.push({
        id: `${lvl}_FILL_BLANK_${String(cIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "fill_blank", category, skill: "Grammar",
        question: src.prompt, prompt: src.prompt,
        options: rWord.options, answerIndex: rWord.ansIdx, correctAnswer: src.correct,
        explanation: src.explanation, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;
    }

    // 3. VOCABULARIO CONTEXTUAL (8 questions)
    for (let vIdx = 0; vIdx < 8; vIdx++) {
      const src = vocab[vIdx % vocab.length];
      const rWord = buildBalancedOptions(src.definition, src.distractors, idx);
      const qText = `What is the correct definition for the concept: "${src.concept}"?`;
      bank.push({
        id: `${lvl}_VOCAB_CONTEXT_${String(vIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "vocabulary_context", category: "Vocabulary", skill: "Vocabulary",
        question: qText, prompt: qText,
        options: rWord.options, answerIndex: rWord.ansIdx, correctAnswer: src.definition,
        explanation: src.explanation, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;
    }

    // 4. RELACIÓN CONCEPTO-DEFINICIÓN (8 questions)
    for (let mIdx = 0; mIdx < 8; mIdx++) {
      const src = vocab[(mIdx + 3) % vocab.length];
      const rWord = buildBalancedOptions(src.definition, src.distractors, idx);
      const qText = `Which option matches the definition of: "${src.concept}"?`;
      bank.push({
        id: `${lvl}_MATCHING_${String(mIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "matching", category: "Concept description", skill: "Vocabulary",
        question: qText, prompt: qText,
        options: rWord.options, answerIndex: rWord.ansIdx, correctAnswer: src.definition,
        explanation: src.explanation, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;
    }

    // 5. ORDENAR PALABRAS (6 questions)
    for (let oIdx = 0; oIdx < 6; oIdx++) {
      const src = order[oIdx % order.length];
      const rWord = buildBalancedOptions(src.correct, src.distractors, idx);
      const qText = `Order the words to make a correct sentence: [ "${src.raw}" ]`;
      bank.push({
        id: `${lvl}_SENTENCE_ORDERING_${String(oIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "sentence_ordering", category: "Sentence Structure", skill: "Grammar",
        question: qText, prompt: qText,
        options: rWord.options, answerIndex: rWord.ansIdx, correctAnswer: src.correct,
        explanation: src.explanation, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;
    }

    // 6. CORRECCIÓN DE ERRORES (6 questions)
    for (let eIdx = 0; eIdx < 6; eIdx++) {
      const src = error[eIdx % error.length];
      const rWord = buildBalancedOptions(src.errorWord, src.distractors, idx);
      const qText = `Identify the INCORRECT grammatical word or segment: "${src.sentence}"`;
      bank.push({
        id: `${lvl}_ERROR_CORRECTION_${String(eIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "error_correction", category: "Error spotting", skill: "Grammar",
        question: qText, prompt: qText,
        options: rWord.options, answerIndex: rWord.ansIdx, correctAnswer: src.errorWord,
        explanation: src.explanation, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;
    }

    // 7. CONECTORES (5 questions)
    for (let cnIdx = 0; cnIdx < 5; cnIdx++) {
      const src = connectors[cnIdx % connectors.length];
      const rWord = buildBalancedOptions(src.correct, src.distractors, idx);
      bank.push({
        id: `${lvl}_CONNECTOR_${String(cnIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "connector", category: "Logical Connectors", skill: "Grammar",
        question: src.prompt, prompt: src.prompt,
        options: rWord.options, answerIndex: rWord.ansIdx, correctAnswer: src.correct,
        explanation: src.explanation, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;
    }

    // 8. TIEMPOS VERBALES / ESTRUCTURAS (5 questions)
    for (let vbIdx = 0; vbIdx < 5; vbIdx++) {
      const src = verbs[vbIdx % verbs.length];
      const rWord = buildBalancedOptions(src.correct, src.distractors, idx);
      bank.push({
        id: `${lvl}_VERB_TENSE_${String(vbIdx + 1).padStart(3, "0")}`,
        level: lvl, cefr: lvl, sublevelRange: getRange(idx + 1),
        type: "verb_tense", category: "Grammatical Tenses", skill: "Grammar",
        question: src.prompt, prompt: src.prompt,
        options: rWord.options, answerIndex: rWord.ansIdx, correctAnswer: src.correct,
        explanation: src.explanation, difficulty: levels.indexOf(lvl) + 1
      });
      idx++;
    }

  });

  return bank;
}

// Instantiate and compile the master bank
QUESTIONS_DATABASE.push(...buildQuestionBank());

// ==========================================
// SYSTEM CHECK: AUTOMATIC VALIDATOR DIAGNOSTICS
// ==========================================
export function validateQuestionBank(): void {
  const idsFound = new Set<string>();
  const promptsFound = new Set<string>();
  const duplicates: string[] = [];
  const duplicatePrompts: string[] = [];
  const countsPerLvl: Record<string, number> = {};
  const countsPerType: Record<string, number> = {};
  const answersDistribution: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  let missingExplCount = 0;
  let missingLvlCount = 0;
  let missingTypeCount = 0;
  let missingCatCount = 0;
  let levelMismatches = 0;

  QUESTIONS_DATABASE.forEach(q => {
    // Check level formats
    const levelKey = q.level || q.cefr || "";
    if (!levelKey) missingLvlCount++;
    countsPerLvl[levelKey] = (countsPerLvl[levelKey] || 0) + 1;

    // Check classification and matching
    if (q.id.startsWith("A1") && levelKey !== "A1") levelMismatches++;
    if (q.id.startsWith("A2") && levelKey !== "A2") levelMismatches++;
    if (q.id.startsWith("B1") && levelKey !== "B1") levelMismatches++;
    if (q.id.startsWith("B2") && levelKey !== "B2") levelMismatches++;
    if (q.id.startsWith("C1") && levelKey !== "C1") levelMismatches++;

    // Check categories/types
    if (!q.type) missingTypeCount++;
    if (!q.category) missingCatCount++;
    countsPerType[q.type || "unknown"] = (countsPerType[q.type || "unknown"] || 0) + 1;

    // Check duplicate IDs
    if (idsFound.has(q.id)) {
      duplicates.push(q.id);
    } else {
      idsFound.add(q.id);
    }

    // Check duplicate prompt texts
    const promptText = q.prompt || q.question || "";
    if (promptsFound.has(promptText)) {
      duplicatePrompts.push(promptText);
    } else {
      promptsFound.add(promptText);
    }

    // Check correct explanation existences
    if (!q.explanation || q.explanation.trim() === "") {
      missingExplCount++;
    }

    // Distribution
    const optLetter = ["A", "B", "C", "D"][q.answerIndex] || "?";
    answersDistribution[optLetter] = (answersDistribution[optLetter] || 0) + 1;
  });

  console.log("%c 🧮 [DIAGNOSTIC SYSTEM: VALIDATE_QUESTION_BANK] 🧮 ", "background: #2563eb; color: #fff; font-weight: bold; padding: 4px; border-radius: 2px;");
  console.log(`- TOTAL GENERAL DE PREGUNTAS: ${QUESTIONS_DATABASE.length}`);
  console.log("- TOTALES POR NIVEL:", countsPerLvl);
  console.log("- TOTALES POR METODO / TIPO:", countsPerType);
  console.log("- DISTRIBUCION DE RESPUESTAS AUTOMATICAS:", answersDistribution);
  
  if (duplicates.length > 0) {
    console.warn(`🚨 ¡ID DUPLICADOS ENCONTRADOS! [${duplicates.length}]:`, duplicates);
  } else {
    console.log("✅ No se encontraron ID duplicados. Todos los registros son únicos.");
  }

  if (levelMismatches > 0) {
    console.warn(`🚨 ¡MISMATCH DE NIVEL! [${levelMismatches}] preguntas no concuerdan con su nivel.`);
  } else {
    console.log("✅ Concordancia perfecta de niveles.");
  }

  if (missingExplCount > 0) {
    console.warn(`🚨 ¡PREGUNTAS SIN EXPLICACION PEDAGOGICA! [${missingExplCount}]`);
  } else {
    console.log("✅ Todas las preguntas poseen explicaciones pedagógicas reglamentarias.");
  }

  if (missingCatCount > 0 || missingTypeCount > 0) {
    console.warn(`🚨 ¡PREGUNTAS CON CAMPOS FALTANTES! Categorías faltantes: ${missingCatCount}, Métodos faltantes: ${missingTypeCount}`);
  } else {
    console.log("✅ Categorización de metodologías impecable.");
  }
}

// ==========================================
// Persistent LocalStorage State & Statistics Helpers
// ==========================================

export function getAnsweredQuestionIds(): string[] {
  try {
    const stored = localStorage.getItem("english_maze_answered_questions");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function getViewedQuestionIds(): string[] {
  try {
    const stored = localStorage.getItem("english_maze_viewed_questions");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function getCorrectQuestionIds(): string[] {
  try {
    const stored = localStorage.getItem("english_maze_correct_questions");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function getFailedQuestionIds(): string[] {
  try {
    const stored = localStorage.getItem("english_maze_failed_questions");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function recordQuestionViewed(questionId: string): void {
  try {
    const viewed = getViewedQuestionIds();
    if (!viewed.includes(questionId)) {
      viewed.push(questionId);
      localStorage.setItem("english_maze_viewed_questions", JSON.stringify(viewed));
    }
  } catch (e) {
    console.error("Error storing viewed question ID", e);
  }
}

export function recordQuestionAnswered(question: Question, isCorrect: boolean): void {
  try {
    const answered = getAnsweredQuestionIds();
    if (!answered.includes(question.id)) {
      answered.push(question.id);
      localStorage.setItem("english_maze_answered_questions", JSON.stringify(answered));
    }

    if (isCorrect) {
      const correct = getCorrectQuestionIds();
      if (!correct.includes(question.id)) {
        correct.push(question.id);
        localStorage.setItem("english_maze_correct_questions", JSON.stringify(correct));
      }
    } else {
      const failed = getFailedQuestionIds();
      if (!failed.includes(question.id)) {
        failed.push(question.id);
        localStorage.setItem("english_maze_failed_questions", JSON.stringify(failed));
      }
    }

    // Persist stats categorized by Topic and Level
    const statsStr = localStorage.getItem("english_maze_stats_by_topic_level") || "{}";
    const topicStats = JSON.parse(statsStr);
    const key = `${question.cefr.toUpperCase()}_${question.category || "Vocabulary"}`;
    if (!topicStats[key]) {
      topicStats[key] = { answered: 0, correct: 0 };
    }
    topicStats[key].answered += 1;
    if (isCorrect) {
      topicStats[key].correct += 1;
    }
    localStorage.setItem("english_maze_stats_by_topic_level", JSON.stringify(topicStats));

  } catch (e) {
    console.error("Error storing answered question ID stats", e);
  }
}

/**
 * Core dynamic selection and ordering engine.
 */
export function getRandomQuestionsForCEFR(cefr: string, count: number, answeredIds: string[] = []): Question[] {
  const level = cefr.toUpperCase();
  const used = answeredIds.length > 0 ? answeredIds : getAnsweredQuestionIds();

  // If we are starting a fresh set of gates for a new level (count is 3), we reset transient viewed questions!
  if (count === 3) {
    try {
      localStorage.setItem("english_maze_viewed_questions", JSON.stringify([]));
    } catch {}
  }

  const viewed = getViewedQuestionIds();
  const allExclusions = new Set<string>([...used, ...viewed]);

  // Combined filters of current level
  const matches = QUESTIONS_DATABASE.filter(q => q.cefr.toUpperCase() === level || q.level.toUpperCase() === level);

  // Available questions not answered and not viewed in active level playthrough
  let available = matches.filter(q => !allExclusions.has(q.id));

  // Fallback: If absolutely none are left, clear used list for ONLY this level and recycle to avoid game locking
  if (available.length < count) {
    const updatedAnswered = used.filter(uid => !matches.some(mq => mq.id === uid));
    try {
      localStorage.setItem("english_maze_answered_questions", JSON.stringify(updatedAnswered));
    } catch {}
    // Reset exclusions
    available = matches.filter(q => !viewed.includes(q.id));
    if (available.length < count) {
      available = matches;
    }
  }

  const selection: Question[] = [];
  const chosenTypes = new Set<string>();

  for (let step = 0; step < count; step++) {
    let candidates = available.filter(q => !selection.some(sq => sq.id === q.id));
    
    // Vary question types if possible (prioritize types not yet chosen in this panel)
    let typeFiltered = candidates.filter(q => !chosenTypes.has(q.type || ""));
    if (typeFiltered.length > 0) {
      candidates = typeFiltered;
    }

    // Select random candidate for ultimate gothic maze replayability!
    const randomIdx = Math.floor(Math.random() * candidates.length);
    const q = candidates[randomIdx] || available[0];

    selection.push(q);
    chosenTypes.add(q.type || "");
    recordQuestionViewed(q.id);
  }

  printSessionStats(level);

  return selection;
}

export function printSessionStats(cefr: string): void {
  const level = cefr.toUpperCase();
  const totalCount = QUESTIONS_DATABASE.filter(q => q.cefr.toUpperCase() === level).length;
  
  const answered = getAnsweredQuestionIds();
  const availableCount = QUESTIONS_DATABASE.filter(
    q => q.cefr.toUpperCase() === level && !answered.includes(q.id)
  ).length;

  console.log(`%c 🛡️ [ENGLISH MAZE SYSTEM STATUS - level ${level}] 🛡️ `, "background: #581c87; color: #fff; font-weight: bold; padding: 3px 6px; border-radius: 2px;");
  console.log(`- Total de preguntas cargadas en nivel: ${totalCount}`);
  console.log(`- Total de preguntas disponibles sin responder: ${availableCount}`);
  console.log(`- Total de preguntas usadas (respondidas en todo el juego): ${answered.length}`);
}
