// Game-Changers Studio | Card Gallery + User Gallery

// Card manifest seeded from real assets with invented titles/tags and simulated save counts.
const builtInCardManifest = [
  // Challenge
  { id: "challenge-02", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-02.png", title: "Consumer Behaviour Framing", text: "Environmental action is being framed exclusively as an issue of consumer behaviour change.", tags: ["consumerism", "behavioural economics", "policy", "ideology", "media"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "'Weak' or 'Strong' Sustainable Consumption? Efficiency, Degrowth, and the 10 Year Framework of Programmes", url: "https://journals.sagepub.com/doi/10.1068/c12279" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 142 },
  { id: "challenge-03", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-03.png", title: "Bullshit Job Exhaustion", text: "Having a \"bullshit job\" and working for hours on end leaves little time to seek out, connect or engage.", tags: ["labour", "burnout", "alienation", "economy", "neoliberalism"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "On the Phenomenon of Bullshit Jobs: A Work Rant", url: "https://davidgraeber.org/wp-content/uploads/2013-On-the-phenomenon-of-bullshit-jobs-A-work-rant.pdf" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 9",
      playedBy: "Yael Sherill",
      team: "Team Capitalism",
      score: 3,
      quote: "At least in the system that we have, you can work in a job, you put in the hours, and you know how much time afterwards you are free to do whatever you want.",
      watchLabel: "Watch moment - 1:58:00",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=7080s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 121 },
  { id: "challenge-04", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-04.png", title: "Homo Economicus Myth", text: "Homo economicus: never-ending stories about humans as self-interested gain-maximisers.", tags: ["ideology", "economy", "behavioural economics", "neoliberalism"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Homo cooperans", url: "https://dspace.library.uu.nl/handle/1874/349372" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 1",
      playedBy: "Max Haiven",
      team: "Team Capitalism",
      score: 4,
      quote: "We are self-maximizing individuals who are out for number one, and we can all be number one in one system.",
      watchLabel: "Watch moment - 26:25",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=1585s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 96 },
  { id: "challenge-05", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-05.png", title: "Fragmented Local Movements", text: "Marginalised local initiatives are having a hard time connecting to broader social change movements.", tags: ["activism", "coordination", "community", "governance", "systems-thinking"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Time to ignite the power of translocal social movements", url: "https://www.thebrokeronline.eu/time-to-ignite-the-power-of-translocal-social-movements-d22/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 133 },
  { id: "challenge-06", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-06.png", title: "Innovation Lockout", text: "Lack of deregulated spaces for inclusive innovation and testing of community-led economies.", tags: ["innovation", "institutions", "policy", "economy"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Buiksloterham", url: "https://www.metabolic.nl/projects/circular-buiksloterham/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 118 },
  { id: "challenge-07", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-07.png", title: "Localism Trap", text: "People are too focused on local resilience rather than systemic drivers of global change.", tags: ["community", "systems-thinking", "governance", "economy"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Recognizing the dark side of sustainability transitions", url: "https://ideas.repec.org/a/spr/jenvss/v13y2023i2d10.1007_s13412-023-00813-0.html" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 104 },
  { id: "challenge-08", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-08.png", title: "Technological Solutionism", text: "Technological solutionism for all kinds of social and environmental problems is proving very resilient.", tags: ["technology", "innovation", "ideology", "neoliberalism"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Techno-Utopianism, Counterfeit and Real", url: "https://c4ss.org/content/43515" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 111 },
  // TODO: Add Ursula Le Guin reference for Growth Lock-In when available.
  { id: "challenge-09", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-09.png", title: "Growth Lock-In", text: "Sustainability policy is dominated by a one-way future consisting only of growth.", tags: ["growth", "economy", "policy", "neoliberalism", "sustainability"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Degrowth: A Vocabulary for a New Era", url: "https://vocabulary.degrowth.org/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 97 },
  { id: "challenge-10", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-10.png", title: "Design Elite Capture", text: "Capture of innovation space by \"design elites\" with stakes vested in the status quo.", tags: ["elitism", "innovation", "institutions", "technology"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "MICHIEL DE LANGE: Strengthening public values through collaborative citymaking", url: "https://www.sharedcities.eu/material/michiel-de-lange_interview/index.html" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 8",
      playedBy: "Beth McCarthy",
      team: "Team Capitalism",
      score: 3,
      quote: "People want to be able to define their own time, the value of that time for them.",
      watchLabel: "Watch moment - 1:50:50",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=6650s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 123 },
  // TODO: Curate composite source (Haraway / Tsing / van Dooren / Latour) manually.
  { id: "challenge-11", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-11.png", title: "Democratic Exclusion", text: "Future generations and non-humans are excluded from established political processes.", tags: ["democracy", "institutions", "inequality", "policy"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 84 },
  { id: "challenge-12", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-12.png", title: "Reality Fragmentation", text: "Fake news, alternative facts and social media conspiracies lead to a fracturing of reality.", tags: ["media", "misinformation", "ideology", "technology"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 109 },
  { id: "challenge-13", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-13.png", title: "Institutional Fragmentation", text: "Institutional fragmentation: there is no synergistic multi-sectoral regulatory framework in sight.", tags: ["institutions", "governance", "policy", "coordination"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 3",
      playedBy: "Yael Sherill",
      team: "Team Capitalism",
      score: 2,
      quote: "It gets way too complicated and actually exploits people who have been participating.",
      watchLabel: "Watch moment - 50:35",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=3035s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 91 },
  { id: "challenge-14", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-14.png", title: "Short-Termism", text: "Short-termism of electoral cycles is not conducive to sustained long-term visioning and planning.", tags: ["policy", "governance", "economy", "sustainability"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 134 },
  { id: "challenge-15", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-15.png", title: "Corporate Influence", text: "Lobbying power and media sway of \"too-big-to-fail\" companies and transnational conglomerates.", tags: ["corporations", "policy", "institutions", "economy"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 88 },
  { id: "challenge-16", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-16.png", title: "NGO Patchwork", text: "NGOs are so good at patching market inadequacies that systemic change seems almost unnecessary.", tags: ["activism", "coordination", "community", "institutions"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 4",
      playedBy: "Max Haiven",
      team: "Team Capitalism",
      score: 3,
      quote: "There's a great deal of profit to be made, whether that profit is material and monetary or symbolic, from being able to claim you can solve everyone else's problems.",
      watchLabel: "Watch moment - 1:00:45",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=3645s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 117 },
  { id: "challenge-17", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-17.png", title: "Dystopian Futures", text: "Public images of the future are bombarded by dystopias and survivalist apocalypses.", tags: ["dystopia", "futures", "technology", "ideology"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 93 },
  { id: "challenge-18", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-18.png", title: "Governance Discontent", text: "General displeasure with governance, stemming partly from economic inequality, leads to cascades of protest votes, creating a wave of dysfunctional nations.", tags: ["governance", "democracy", "economy", "inequality", "policy"], author: "Pekko Koskinen", edition: "From Commons to NFTs Edition", sourceReference: "event-based player submission", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 6",
      playedBy: "Yael Sherill",
      team: "Team Capitalism",
      score: 3,
      quote: "Participatory budgeting means that people who don't necessarily have any particular skill or training are involved in decision-making at such levels of complexity that are sometimes way above their understanding.",
      watchLabel: "Watch moment - 1:14:10",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=4450s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 101 },
  { id: "challenge-20", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-20.png", title: "Analytical Vocabulary Gap", text: "The virtualisation of a growing number of economic activities signals a control crisis in the making, one for which we lack an analytical vocabulary.", tags: ["technology", "economy", "governance", "systems-thinking", "innovation"], author: "Jaromil", edition: "From Commons to NFTs Edition", sourceReference: "From Commons to NFTs book (Aksioma, 2022)", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 86 },
  { id: "challenge-21", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-21.png", title: "Commons Imaginary Critique", text: "Philosophers, lawyers and economists in the West have engaged in a kind of intellectual willing-into-existence of an outside of capital that might exist elsewhere. This cosmology of the commons has always felt constructed and abstract, never full.", tags: ["commons", "ideology", "institutions", "systems-thinking", "community"], author: "Jaya Klara Brekke", edition: "From Commons to NFTs Edition", sourceReference: "From Commons to NFTs book (Aksioma, 2022)", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 138 },
  { id: "challenge-22", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-22.png", title: "Open Source Burnout", text: "Free and open source technologies lead to massive self-exploitation of developers.", tags: ["technology", "labour", "commons", "burnout", "economy"], author: "Joram Schwartzmann", edition: "panke.gallery Edition", sourceReference: "event-based online submission", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 82 },
  { id: "challenge-23", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-23.png", title: "Democratic Stagnation", text: "Western so-called democracies have embraced representative democracy as a given and have not invested in innovating governance capabilities.", tags: ["democracy", "governance", "policy", "innovation", "institutions"], author: "Erdemmino", edition: "panke.gallery Edition", sourceReference: "event-based online submission", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 114 },
  { id: "challenge-24", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-24.png", title: "Self-Optimisation Culture", text: "Change-makers have ceased seeking political change at large, but instead pursue a triple bottom line or focus on personal growth.", tags: ["labour", "activism", "neoliberalism", "ideology", "consumerism"], author: "Erdemmino", edition: "panke.gallery Edition", sourceReference: "event-based online submission", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 92 },
  { id: "challenge-26", type: "challenge", imagePath: "../assets/cards/Challenge/CARDS_CHALLENGE-26.png", title: "Connected World Peace Narrative", text: "The connected world as a vector for peace.", tags: ["technology", "futures", "utopianism", "coordination", "community"], author: "fuckgoogleaskmeanything (IG)", edition: "panke.gallery Edition", sourceReference: "event-based online submission", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 99 },

  // Intervention
  { id: "intervention-02", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-02.png", title: "Anticipedia Futures Library", text: "Anticipedia: a library of capitalist and post-capitalist visions of the future from around the world.", tags: ["futures", "knowledge", "commons", "culture"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Open Futures Library", url: "https://actionforesight.net/open-futures-library/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 173 },
  { id: "intervention-03", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-03.png", title: "AR/VR Future Pre-Experiences", text: "AR/VR movement bringing to life pre-experiences of real-utopian possibilities in the here-and-now.", tags: ["technology", "futures", "experimentation", "culture"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Glimpse: Utopian Fiction Could Help Us Unlock the Bright Future We Never Imagined", url: "https://futurism.com/glimpse-utopia-dystopia-science-fiction" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 164 },
  { id: "intervention-04", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-04.png", title: "Open Innovation Crowdfunding", text: "A crowdfunding platform for radical open source innovation and e-participatory budgeting.", tags: ["economy", "technology", "commons", "governance"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "E-Participatory Budgeting: E-Democracy from Theory to Success?", url: "https://www.agora-parl.org/resources/library/e-participatory-budgeting-e-democracy-theory-success" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 156 },
  { id: "intervention-05", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-05.png", title: "Citizen Science Mapping", text: "Citizen science project mapping social and ecological initiatives, their ambitions and challenges.", tags: ["science", "community", "data", "commons"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [
    { title: "Collaboratively mapping alternative economies", url: "https://wiki.p2pfoundation.net/Mutualizing_Urban_Provisioning_Systems" },
    { title: "Atlas of Utopias", url: "https://transformativecities.org/atlas-of-utopias/" },
    { title: "Seeds of Good Anthropocenes", url: "https://goodanthropocenes.net/" }
  ], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 5",
      playedBy: "Philip Horst",
      team: "Team Commonism",
      score: 4,
      quote: "Everyone can contribute with sensors and other forms of measurable data to prove that there is a limit to your expansion.",
      watchLabel: "Watch moment - 1:10:55",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=4255s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 149 },
  { id: "intervention-06", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-06.png", title: "Collaboration Camp", text: "Collaboration camp fostering synergies between grassroots initiatives and municipal government.", tags: ["governance", "community", "experimentation", "policy"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Co-City Bologna", url: "https://www.opendemocracy.net/democraciaabierta/mara-balestrini-valeria-righi/citizenship-and-democratic-production" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 10",
      playedBy: "Ela Kagel",
      team: "Team Commonism",
      score: 4,
      quote: "What we would like to see here is a truly collective movement which is also strengthened by local policy-makers.",
      watchLabel: "Watch moment - 2:10:27",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=7827s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 171 },
  { id: "intervention-07", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-07.png", title: "Futures Town Halls", text: "Establish a tradition of town-hall style meetings for futures visioning and deliberative democracy.", tags: ["democracy", "governance", "community", "futures"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Foresight in a Network Era: Peer-producing Alternative Futures", url: "https://jfsdigital.org/articles-and-essays/2012-2/vol-17-no-1-september-2012/article/foresight-in-a-network-era-peer-producing-alternative-futures/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 2",
      playedBy: "Philip Horst",
      team: "Team Commonism",
      score: 5,
      quote: "Developing your skills and being able to live out your skills is really dependent on the freedom you have for money and how to spend your time.",
      watchLabel: "Watch moment - 43:55",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=2635s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 158 },
  { id: "intervention-08", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-08.png", title: "Translocal Solidarity Network", text: "Establish a translocal solidarity network of initiatives from around the world, relevant to yours.", tags: ["community", "commons", "network", "activism"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Time to ignite the power of translocal social movements", url: "https://www.thebrokeronline.eu/time-to-ignite-the-power-of-translocal-social-movements-d22/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 167 },
  { id: "intervention-09", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-09.png", title: "Futures Festivals", text: "Futures Festivals: pop-up spaces where diverse economic practices are co-created and performed.", tags: ["culture", "economy", "experimentation", "community"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Feminist Futures Festival", url: "https://www.tndm.pt/en/calendar/feminist-futures-festival/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 186 },
  { id: "intervention-10", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-10.png", title: "Game Democracy", text: "Game design initiative promoting critical public engagement with diverse alternative economies.", tags: ["culture", "economy", "experimentation", "democracy"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Le Grand Jeu", url: "https://chamberofcommons.waag.org/games/le-grand-jeu/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 174 },
  { id: "intervention-11", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-11.png", title: "Guerilla Theatre", text: "Guerilla theatre group performing radical alternatives to alienated neoliberal societies on city streets.", tags: ["culture", "activism", "art", "community"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Theatre of the Oppressed", url: "https://imaginaction.org/media/our-methods/theatre-of-the-oppressed-2/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 152 },
  { id: "intervention-12", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-12.png", title: "Planetary Boundary Monitoring", text: "Invent new ways to define, assess or monitor transformations within planetary boundaries.", tags: ["science", "ecology", "data", "governance"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Doughnut Economics by Kate Raworth", url: "https://www.penguin.co.uk/books/429710/doughnut-economics-by-kate-raworth/9781847941398" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 181 },
  { id: "intervention-13", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-13.png", title: "Scientific Open Letter", text: "Open letter signed by hundreds of scientists pointing the way to a post-capitalist transformation.", tags: ["science", "policy", "activism", "economy"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Post-Growth Open Letter to EU institutions signed by over 200 scientists: \"Europe, It's Time to End the Growth Dependency\"", url: "https://degrowth.org/2018/09/06/post-growth-open-letter/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 148 },
  { id: "intervention-14", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-14.png", title: "Post-Capitalist Sci-Fi", text: "You and Kim Stanley Robinson write the best post-capitalist fiction novel ever.", tags: ["culture", "futures", "literature", "imagination"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "New York 2140", url: "https://www.kimstanleyrobinson.info/content/new-york-2140" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 9",
      playedBy: "Laura Lotti",
      team: "Team Commonism",
      score: 4,
      quote: "Utopias only live in the realm of the abstract until someone makes them real or starts to bring them into people's minds.",
      watchLabel: "Watch moment - 2:01:32",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=7292s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 162 },
  { id: "intervention-15", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-15.png", title: "Alternative Climate Negotiations", text: "You present alternatives to neoliberal policies at discussion tables at the next climate negotiations.", tags: ["policy", "climate", "governance", "activism"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Post-Growth 2018 Conference in Brussels", url: "https://www.postgrowth2018.eu/why/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 165 },
  { id: "intervention-16", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-16.png", title: "Transitioners' Wikileaks", text: "A Transitioners' Wikileaks exposes the underbelly of behind-the-scenes affairs.", tags: ["governance", "transparency", "activism", "media"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "WikiLeaks cables reveal how US manipulated climate accord", url: "https://www.theguardian.com/environment/2010/dec/03/wikileaks-us-manipulated-climate-accord" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 157 },
  { id: "intervention-17", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-17.png", title: "Parliament Direct Action", text: "You team up with Extinction Rebellion, glueing your nude selves onto the parliament building.", tags: ["activism", "climate", "direct action", "politics"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, sourceReferences: [{ title: "Extinction Rebellion protesters dressed as canaries glue themselves to Walkie Talkie building entrance in central London", url: "https://www.thesun.co.uk/news/10129635/extinction-rebellion-london-walkie-talkie/" }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 169 },
  { id: "intervention-18", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-18.png", title: "Commons Hackathon", text: "Hackathon: a cross-disciplinary platform where members exchange ideas and develop projects.", tags: ["technology", "commons", "experimentation", "community"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 154 },
  { id: "intervention-19", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-19.png", title: "Parallel Commons Infrastructure", text: "A structure parallel to or a parasite of the economy/governance that people can opt into and that activates with a sufficient number of participants.", tags: ["commons", "governance", "economy", "experimentation"], author: "Pekko Koskinen", edition: "From Commons to NFTs Edition", sourceReference: "event-based player submission", sourceReferences: [{ title: "event-based player submission", url: null }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 177 },
  { id: "intervention-20", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-20.png", title: "Bioregional Network", text: "An emerging network of ecovillages and hubs establishing bioregional food networks, thus reaching millions of people and infusing them with the spirit of the commons.", tags: ["commons", "ecology", "community", "economy"], author: "Felix Fritsch", edition: "From Commons to NFTs Edition", sourceReference: "event-based player submission", sourceReferences: [{ title: "event-based player submission", url: null }], artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 4",
      playedBy: "Ela Kagel",
      team: "Team Commonism",
      score: 4,
      quote: "That really sets you free from the pressure of the market economy.",
      watchLabel: "Watch moment - 1:03:46",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=3826s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 159 },
  { id: "intervention-22", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-22.png", title: "Crypto Commons Funding", text: "While it might still be \"easier to imagine the end of the world than the end of capitalism\", crypto tokens and NFTs make it just a little bit easier to tap the end of capitalism for those funds you will need in order to build new worlds.", tags: ["crypto", "economy", "technology", "commons"], author: "Jaya Klara Brekke", edition: "From Commons to NFTs Edition", sourceReference: "From Commons to NFTs book (Aksioma, 2022)", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 168 },
  { id: "intervention-24", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-24.png", title: "Institutional Trojan Horse", text: "You utilise cultural institutions to shield yourselves behind the motto of \"it's just art\" while proceeding to experiment with real applications for postcapitalist economic infrastructure and social coordination.", tags: ["art", "experimentation", "economy", "commons"], author: "Pablo Somonte Ruano", edition: "Commons Hub Edition", sourceReference: "Best card idea winner for Commons Hub edition", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, saveCount: 188 },
  { id: "intervention-25", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-25.png", title: "Local Sharing Networks", text: "Communities spontaneously develop local cooperation by sharing goods and services outside of financial systems.", tags: ["community", "commons", "economy", "cooperation"], author: "Joram Schwartzmann", edition: "Panke Gallery Edition", sourceReference: "Online submission for panke.gallery edition", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 6",
      playedBy: "Laura Lotti",
      team: "Team Commonism",
      score: 4,
      quote: "We see huge evidence for communities that already spontaneously develop local cooperation and share goods and services and favors with one another.",
      watchLabel: "Watch moment - 1:18:04",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=4684s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 147 },
  { id: "intervention-26", type: "intervention", imagePath: "../assets/cards/Intervention/CARDS_INTERVENTION-26.png", title: "Viral Protest Song", text: "You write a viral song about bringing down the patriarchy that is played at the president's inauguration.", tags: ["culture", "activism", "media", "feminism"], author: "Joram Schwartzmann", edition: "Panke Gallery Edition", sourceReference: "Online submission for panke.gallery Edition", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], documentedUses: [
    {
      context: "Panke Gallery - Berlin, 28.10.2023",
      move: "Move 8",
      playedBy: "Philip Horst",
      team: "Team Commonism",
      score: 3,
      quote: "I have this card where 'You write a viral song about bringing down the patriarchy that is played at the president's inauguration'...",
      watchLabel: "Watch moment - 1:53:50",
      watchUrl: "https://www.youtube.com/watch?v=inFWCoyXwG4&t=6830s"
    }
  ], isUserCreated: false, audienceScore: null, saveCount: 176 },

  // Wildcard
  { id: "wildcard-02", type: "wildcard", imagePath: "../assets/cards/Wildcard/CARDS_WILDCARD-02.png", title: "Solar Flare Blackout", text: "Solar flare: all internet and telecommunication infrastructure is fried.", tags: ["technology", "infrastructure", "crisis", "communications", "blackout"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, inGameEffect: "For the next 3 rounds, all teams must build their stories without collaboration.", saveCount: 122 },
  { id: "wildcard-03", type: "wildcard", imagePath: "../assets/cards/Wildcard/CARDS_WILDCARD-03.png", title: "Infrastructure Collapse", text: "Integral tech infrastructure crumbles under lack of maintenance by unpaid developers and brings down all chat communication.", tags: ["technology", "infrastructure", "labour", "crisis", "communications"], author: "Joram Schwartzmann", edition: "Panke Gallery Edition", sourceReference: "Online submission for panke.gallery edition", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, inGameEffect: "For the next 2 rounds, the team that drew this card loses 20 seconds from its storytelling timer.", saveCount: 119 },
  { id: "wildcard-04", type: "wildcard", imagePath: "../assets/cards/Wildcard/CARDS_WILDCARD-04.png", title: "Discord Outage", text: "Discord servers are down. Activists need time to switch to another (open source) communication tool.", tags: ["technology", "activism", "communications", "open-source", "disruption"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, inGameEffect: "For the next round, the alternative / commonist team must build its story without collaboration.", saveCount: 113 },
  { id: "wildcard-05", type: "wildcard", imagePath: "../assets/cards/Wildcard/CARDS_WILDCARD-05.png", title: "Alien Supply Coup", text: "The aliens have finally unmasked themselves and taken over the world's strategic supplies by force.", tags: ["futures", "crisis", "resources", "speculation", "supply chains"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, inGameEffect: "For the next 2 rounds, choose one project field; both teams get -1 to their average score there.", saveCount: 126 },
  { id: "wildcard-06", type: "wildcard", imagePath: "../assets/cards/Wildcard/CARDS_WILDCARD-06.png", title: "Oligarchy Complete", text: "Oligarchy complete. Envisioning futures is now an outlawed activity.", tags: ["governance", "oligarchy", "repression", "futures", "authoritarianism"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, inGameEffect: "For the next 2 rounds, the alternative / commonist team may not play cards on one chosen project field.", saveCount: 108 },
  { id: "wildcard-07", type: "wildcard", imagePath: "../assets/cards/Wildcard/CARDS_WILDCARD-07.png", title: "Homo Technicus", text: "Homo Technicus: a new promising genus spawned by the advent of free markets.", tags: ["technology", "economy", "futures", "ideology", "posthuman"], author: "fuckgoogleaskmeanything (IG)", edition: "Panke Gallery Edition", sourceReference: "Online submission for panke.gallery edition", artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, inGameEffect: "For the next 2 rounds, tech-related interventions and challenges get +1 to their average score.", saveCount: 132 },
  { id: "wildcard-08", type: "wildcard", imagePath: "../assets/cards/Wildcard/CARDS_WILDCARD-08.png", title: "Mass Youth Uprising", text: "For months on end, a lone girl protests in front of the national parliament. This year, she is joined by millions. Apparently they are not stopping.", tags: ["activism", "youth", "democracy", "uprising", "climate"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, inGameEffect: "For the next 2 rounds, the alternative / commonist team gains 20 extra seconds of storytelling time.", saveCount: 124 },
  { id: "wildcard-09", type: "wildcard", imagePath: "../assets/cards/Wildcard/CARDS_WILDCARD-09.png", title: "Rights of Nature Breakthrough", text: "The Rights of Nature have received a substantial boost in legislation, resulting in profound ripple effects.", tags: ["ecology", "law", "governance", "rights", "policy"], author: "Rok Kranjc", edition: "Base Game Edition", sourceReference: null, artworkAuthor: null, supporter: null, relatedMaterials: [], visualVariants: [], isUserCreated: false, audienceScore: null, inGameEffect: "For the next 2 rounds, ecology-related interventions may not be co-opted or challenged.", saveCount: 129 }
];

const SHARED_VOCABULARY = window.GC_SHARED_VOCABULARY || { buzzwords: [], arenas: [] };
const builtInBuzzwords = Array.isArray(SHARED_VOCABULARY.buzzwords) ? SHARED_VOCABULARY.buzzwords : [];
const builtInArenas = Array.isArray(SHARED_VOCABULARY.arenas) ? SHARED_VOCABULARY.arenas : [];

const TEMPLATE_PATHS = {
  challenge: "../assets/cards/Challenge/Challenge_Blank.jpg",
  intervention: "../assets/cards/Intervention/Intervention_Blank.jpg",
  wildcard: "../assets/cards/Wildcard/Wildcard_Blank.jpg"
};

const BOARD_TEMPLATE_PATHS = {
  2: "../assets/board/Board%20Templates/Board-template-2-Wedges.png",
  3: "../assets/board/Board%20Templates/Board-template-3-Wedges.png",
  4: "../assets/board/Board%20Templates/Board-template-4-Wedges.png",
  6: "../assets/board/Board%20Templates/Board-template-6-Wedges.png"
};

const WEDGE_POSITIONS = {
  2: [
    { x: 50, y: 86, rotation: 0 },
    { x: 50, y: 14, rotation: 180 }
  ],
  3: [
    { x: 50, y: 80, rotation: 0 },
    { x: 38, y: 44, rotation: 120 },
    { x: 62, y: 44, rotation: 240 }
  ],
  4: [
    { x: 50, y: 20, rotation: 0 },
    { x: 80, y: 50, rotation: 90 },
    { x: 50, y: 80, rotation: 180 },
    { x: 20, y: 50, rotation: 270 }
  ],
  6: [
    { x: 50, y: 15, rotation: 0 },
    { x: 80, y: 32, rotation: 60 },
    { x: 80, y: 68, rotation: 120 },
    { x: 50, y: 85, rotation: 180 },
    { x: 20, y: 68, rotation: 240 },
    { x: 20, y: 32, rotation: 300 }
  ]
};

const THUMBNAIL_TAG_POSITIONS = {
  2: [
    { x: 50, y: 25 },
    { x: 50, y: 75 }
  ],
  3: [
    { x: 50, y: 22 },
    { x: 50, y: 50 },
    { x: 50, y: 78 }
  ],
  4: [
    { x: 32, y: 30 },
    { x: 68, y: 30 },
    { x: 32, y: 70 },
    { x: 68, y: 70 }
  ],
  6: [
    { x: 32, y: 24 },
    { x: 68, y: 24 },
    { x: 32, y: 52 },
    { x: 68, y: 52 },
    { x: 32, y: 80 },
    { x: 68, y: 80 }
  ]
};

const DAO_SEED_DATA = {
  treasury: {
    total: 4680,
    available: 620,
    reserved: 600,
    pendingReleases: 4,
    supportCredits: 48
  },
  themes: [
    { id: "theme-degrowth", title: "Degrowth Futures", description: "Rehearse pathways that make sufficiency feel desirable.", votes: 64 },
    { id: "theme-platform", title: "Platform Cooperativism", description: "Co-own the stack instead of renting it.", votes: 52 },
    { id: "theme-crypto", title: "Crypto Commons", description: "Govern tokens and ledgers for collective benefit.", votes: 41 },
    { id: "theme-regencities", title: "Regenerative Cities", description: "Urban metabolisms that regenerate rather than extract.", votes: 57 },
    { id: "theme-publishing", title: "Post-Capitalist Publishing", description: "Rethink circulation, attribution, and revenue for creators.", votes: 38 }
  ],
  boards: [
    { id: "board-metabolism", title: "Circular Metabolism Edition", description: "Board + decks exploring urban nutrient loops.", votes: 44 },
    { id: "board-token", title: "Tokenized Commons Edition", description: "DAO starter kit with on-chain governance prompts.", votes: 37 },
    { id: "board-planetary", title: "Planetary Care Edition", description: "Assemblages that center care work and repair.", votes: 29 },
    { id: "board-infra", title: "Infra Sovereignty Board", description: "Local infra stewardship with off-grid options.", votes: 33 }
  ],
  pairings: [
    { id: "pair-green-vs-degrowth", title: "Green Growth vs Degrowth", description: "Efficiency narratives against sufficiency arguments.", votes: 46 },
    { id: "pair-capitalism-commonism", title: "Capitalism vs Commonism", description: "Extractive accumulation meets cooperative provisioning.", votes: 52 },
    { id: "pair-vectoralists-hackers", title: "Vectoralists vs Hackers", description: "Proprietary stack vs liberated stack.", votes: 39 },
    { id: "pair-civic-tech", title: "Platform State vs Civic Tech", description: "Centralized platform logic vs civic-led protocols.", votes: 31 }
  ],
  players: [
    {
      id: "amber-case",
      name: "Amber Case",
      initials: "AC",
      roleTags: ["anthropologist", "designer", "technology"],
      shortBio: "Cyborg anthropologist, designer, and author researching calm technology and the relationship between humans and machines.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 26
    },
    {
      id: "barbara-cueto",
      name: "Barbara Cueto",
      initials: "BC",
      roleTags: ["curator", "researcher", "digital culture"],
      shortBio: "Independent curator and researcher based in Berlin, working at the intersection of contemporary art, digital culture, and emerging technologies.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 19
    },
    {
      id: "beth-mccarthy",
      name: "Beth McCarthy",
      initials: "BM",
      roleTags: ["strategist", "researcher", "experience design"],
      shortBio: "Berlin-based strategist, researcher, and experience designer, associated with Funding the Commons / Earth Commons.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 23
    },
    {
      id: "catherine-leigh-schmidt",
      name: "Catherine Leigh Schmidt",
      initials: "CLS",
      roleTags: ["artist", "designer", "writer"],
      shortBio: "Artist, designer, and writer working across publishing, websites, and visual culture; also affiliated with Panacea Publishing and Economic Space Agency.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 20
    },
    {
      id: "ela-kagel",
      name: "Ela Kagel",
      initials: "EK",
      roleTags: ["digital strategy", "commons", "cooperativism"],
      shortBio: "Digital strategist and cultural producer focused on commons-based economies, cooperativism, and equitable digital infrastructures.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 34
    },
    {
      id: "laura-lotti",
      name: "Laura Lotti",
      initials: "LL",
      roleTags: ["research", "web3", "institutions"],
      shortBio: "Researcher, analyst, and writer studying networked organizations, blockchain cultures, and the political economy of digital systems.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 29
    },
    {
      id: "penny-rafferty",
      name: "Penny Rafferty",
      initials: "PR",
      roleTags: ["writer", "theory", "art worlds"],
      shortBio: "Writer and theorist working on culture, technology, DAOs, and new forms of organization in the arts.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 18
    },
    {
      id: "silvia-dal-dosso",
      name: "Silvia Dal Dosso",
      initials: "SDD",
      roleTags: ["artist", "researcher", "web subcultures"],
      shortBio: "Artist, writer, and researcher focused on digital technologies, internet subcultures, and transmedia practice; co-founder of Clusterduck.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 22
    },
    {
      id: "valentina-tanni",
      name: "Valentina Tanni",
      initials: "VT",
      roleTags: ["art history", "curation", "internet culture"],
      shortBio: "Art historian, curator, and lecturer whose work focuses on art, technology, and web culture.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 24
    },
    {
      id: "esben-holk",
      name: "Esben Holk",
      initials: "EH",
      roleTags: ["digital art", "creative code", "performance"],
      shortBio: "Digital artist and programmer based in Berlin, working with creative code, performance, and digital collage.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 17
    },
    {
      id: "gunseli-yalcinkaya",
      name: "Günseli Yalcinkaya",
      initials: "GY",
      roleTags: ["writer", "internet folklore", "research"],
      shortBio: "Writer, researcher, and internet folklorist focused on online culture, technology, and the myths embedded in digital systems.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 25
    },
    {
      id: "bani-brusadin",
      name: "Bani Brusadin",
      initials: "BB",
      roleTags: ["curation", "critical tech", "education"],
      shortBio: "Curator, educator, and researcher exploring critical technologies, digital culture, and planetary infrastructures; founder of The Influencers.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 21
    },
    {
      id: "dan-hassler-forest",
      name: "Dan Hassler-Forest",
      initials: "DHF",
      roleTags: ["media studies", "culture", "critique"],
      shortBio: "Media scholar and assistant professor whose work examines popular culture, power, and capitalism.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 27
    },
    {
      id: "erik-swyngedouw",
      name: "Erik Swyngedouw",
      initials: "ES",
      roleTags: ["geography", "political ecology", "urbanism"],
      shortBio: "Professor of geography whose work explores governance, participation, natural resources, and urbanisation.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 30
    },
    {
      id: "felix-fritsch",
      name: "Felix Fritsch",
      initials: "FF",
      roleTags: ["crypto commons", "political economy", "research"],
      shortBio: "Researcher working on the political economy of crypto and co-founder of the Crypto Commons Association.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 28
    },
    {
      id: "geert-lovink",
      name: "Geert Lovink",
      initials: "GL",
      roleTags: ["media theory", "internet criticism", "network cultures"],
      shortBio: "Dutch media theorist and founding director of the Institute of Network Cultures, focused on digital culture and online platforms.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 31
    },
    {
      id: "james-bridle",
      name: "James Bridle",
      initials: "JB",
      roleTags: ["artist", "writer", "technology"],
      shortBio: "Writer, artist, and technologist working across literature, networks, and political questions raised by technology.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 33
    },
    {
      id: "jeff-emmett",
      name: "Jeff Emmett",
      initials: "JE",
      roleTags: ["token engineering", "commons", "regenerative economies"],
      shortBio: "Researcher and engineering communicator at BlockScience, advisor to Commons Stack and related commons-oriented projects.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 32
    },
    {
      id: "jo-lindsay-walton",
      name: "Jo Lindsay Walton",
      initials: "JLW",
      roleTags: ["arts", "climate", "speculation"],
      shortBio: "Research fellow in Arts, Climate and Technology at the University of Sussex, and writer/editor working across speculative and political culture.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 19
    },
    {
      id: "joshua-davila",
      name: "Joshua Dávila",
      initials: "JD",
      roleTags: ["blockchain politics", "writing", "cooperation"],
      shortBio: "Writer and researcher on the political economy of blockchain, founder of The Blockchain Socialist, and co-founder of Bread Cooperative.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 22
    },
    {
      id: "keir-milburn",
      name: "Keir Milburn",
      initials: "KM",
      roleTags: ["political economy", "research", "organisation"],
      shortBio: "Writer, researcher, and co-director of Abundance, working on economic democracy, organisation, and political strategy.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 26
    },
    {
      id: "mark-cinkevich",
      name: "Mark Cinkevich",
      initials: "MC",
      roleTags: ["artist", "research", "infrastructure"],
      shortBio: "Belarus-born interdisciplinary researcher and artist exploring infrastructural and social landscapes, extractivism, and critical speculation.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 20
    },
    {
      id: "matthew-slater",
      name: "Matthew Slater",
      initials: "MS",
      roleTags: ["community currencies", "software", "mutual credit"],
      shortBio: "Open-source developer and theorist of community currencies, Community Forge, and the Credit Commons.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 23
    },
    {
      id: "max-haiven",
      name: "Max Haiven",
      initials: "MH",
      roleTags: ["radical imagination", "political economy", "writing"],
      shortBio: "Writer, teacher, and Canada Research Chair in the Radical Imagination, working on culture, value, and post-capitalist critique.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 35
    },
    {
      id: "pekko-koskinen",
      name: "Pekko Koskinen",
      initials: "PK",
      roleTags: ["game design", "social forms", "play"],
      shortBio: "Artist and designer whose work experiments with modified, playful structures and new forms of everyday life.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 18
    },
    {
      id: "srecko-horvat",
      name: "Srećko Horvat",
      initials: "SH",
      roleTags: ["philosophy", "politics", "writing"],
      shortBio: "Philosopher, writer, and political activist working across contemporary politics, Europe, and the new left.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 34
    },
    {
      id: "vuk-cosic",
      name: "Vuk Ćosić",
      initials: "VC",
      roleTags: ["net art", "media art", "internet history"],
      shortBio: "Pioneer of net.art known for ASCII-based work and foundational internet art practice.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 16
    },
    {
      id: "wassim-alsindi",
      name: "Wassim Z. Alsindi",
      initials: "WZA",
      roleTags: ["cryptoeconomics", "philosophy", "p2p systems"],
      shortBio: "Researcher and creative director of 0xSalon focused on peer-to-peer systems, cryptoeconomic design, and post-disciplinary knowledge practices.",
      status: "confirmed",
      preference: "either",
      assignable: true,
      votable: true,
      votes: 21
    }
  ],
  pendingPlayers: [
    { id: "helen-hester", name: "Helen Hester", initials: "HH", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "mckenzie-wark", name: "McKenzie Wark", initials: "MW", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "primavera-de-filippi", name: "Primavera De Filippi", initials: "PDF", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "benjamin-bratton", name: "Benjamin Bratton", initials: "BB", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "roberto-alonso-trillo", name: "Roberto Alonso Trillo", initials: "RAT", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "jason-hickel", name: "Jason Hickel", initials: "JH", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "kate-raworth", name: "Kate Raworth", initials: "KR", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "giorgos-kallis", name: "Giorgos Kallis", initials: "GK", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "hito-steyerl", name: "Hito Steyerl", initials: "HS", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "stacco-troncoso", name: "Stacco Troncoso", initials: "ST", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "kei-kreutler", name: "Kei Kreutler", initials: "KK", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "trebor-scholz", name: "Trebor Scholz", initials: "TS", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false },
    { id: "yanis-varoufakis", name: "Yanis Varoufakis", initials: "YV", shortBio: "Community-nominated for future sessions.", status: "pending_confirmation", assignable: false, votable: false }
  ],
  proposals: [
    {
      id: "prop-localization-batch",
      title: "Localization batch: interface + core deck",
      description: "Translate and localize the core interface and one playable deck for a new language community. This only begins once the minimum commissioning threshold is reached.",
      fundingMode: "threshold",
      raised: 220,
      target: 480,
      minimumRequired: 480,
      carryOverAmount: 90,
      monthStatus: "carried_over",
      supporterCount: 6,
      helperText: "Needs at least EUR 480 to unlock. Unmet support rolls into next month."
    },
    {
      id: "prop-artwork-commission",
      title: "Card artwork commission: 6-card set",
      description: "Commission a small illustrated batch to replace placeholder card imagery with artist-made visuals. The work is commissioned as a set once the minimum budget is reached.",
      fundingMode: "threshold",
      raised: 340,
      target: 900,
      minimumRequired: 900,
      carryOverAmount: 120,
      monthStatus: "new",
      supporterCount: 7,
      helperText: "Needs at least EUR 900 to unlock. Unmet support rolls into next month."
    },
    {
      id: "prop-community-edition",
      title: "Seed fund for a community-led edition",
      description: "Seed support for a partner group to co-curate and prototype a new edition around its own struggles, practices, and vocabulary.",
      fundingMode: "threshold",
      raised: 290,
      target: 750,
      minimumRequired: 750,
      carryOverAmount: 0,
      monthStatus: "new",
      supporterCount: 6,
      helperText: "Needs at least EUR 750 to unlock. Unmet support rolls into next month."
    },
    {
      id: "prop-platform-maintenance",
      title: "Platform maintenance and technical stewardship",
      description: "Ongoing maintenance for the platform: bug fixing, hosting, upgrades, and keeping the archive stable and usable. Any amount raised this month can be allocated directly.",
      fundingMode: "flexible",
      raised: 140,
      target: 220,
      minimumRequired: null,
      carryOverAmount: 0,
      monthStatus: "new",
      supporterCount: 9,
      helperText: "Any amount raised this month will be allocated directly."
    },
    {
      id: "prop-documentation",
      title: "Documentation and commons moderation",
      description: "Support the invisible labor of keeping the commons legible: editing notes, reviewing submissions, maintaining metadata, and moderating contributions.",
      fundingMode: "flexible",
      raised: 110,
      target: 180,
      minimumRequired: null,
      carryOverAmount: 0,
      monthStatus: "new",
      supporterCount: 7,
      helperText: "Any amount raised this month will be allocated directly."
    },
    {
      id: "prop-facilitation",
      title: "Session facilitation and preparation",
      description: "Support facilitation labor for recurring sessions: preparation, coordination, hosting, and post-session follow-up.",
      fundingMode: "flexible",
      raised: 95,
      target: 160,
      minimumRequired: null,
      carryOverAmount: 0,
      monthStatus: "new",
      supporterCount: 6,
      helperText: "Any amount raised this month will be allocated directly."
    },
    {
      id: "prop-accessibility",
      title: "Accessibility and captioning support",
      description: "Make recorded sessions and published materials more accessible through captioning, transcript cleanup, and access-oriented formatting.",
      fundingMode: "flexible",
      raised: 70,
      target: 120,
      minimumRequired: null,
      carryOverAmount: 0,
      monthStatus: "new",
      supporterCount: 5,
      helperText: "Any amount raised this month will be allocated directly."
    },
    {
      id: "prop-research-decks",
      title: "Research and deck development support",
      description: "Support the research and writing work behind new decks, special editions, and stronger thematic curation.",
      fundingMode: "flexible",
      raised: 150,
      target: 240,
      minimumRequired: null,
      carryOverAmount: 0,
      monthStatus: "new",
      supporterCount: 8,
      helperText: "Any amount raised this month will be allocated directly."
    }
  ],
  fundedLastMonth: [
    {
      id: "last-docs-moderation",
      title: "Documentation and moderation cycle",
      amountFunded: 210,
      allocationStatus: "fully funded",
      outcomeNote: "Session notes were edited, tagged, and published with updated metadata."
    },
    {
      id: "last-artwork-prototype",
      title: "Prototype artwork commission (completed)",
      amountFunded: 520,
      allocationStatus: "fully funded",
      outcomeNote: "A pilot 3-card set was delivered to replace placeholder imagery."
    },
    {
      id: "last-platform-sprint",
      title: "Platform maintenance sprint",
      amountFunded: 300,
      allocationStatus: "fully funded",
      outcomeNote: "Hosting upgrades and bug fixes shipped, improving stability and load times."
    },
    {
      id: "last-captioning",
      title: "Captioning for recorded session",
      amountFunded: 120,
      allocationStatus: "partial monthly support",
      outcomeNote: "Captions and transcript cleanup covered one recorded session."
    },
    {
      id: "last-seed-partner",
      title: "Seed support for partner edition prep",
      amountFunded: 280,
      allocationStatus: "carried forward and in progress",
      outcomeNote: "Initial research and scoping completed with partner facilitators."
    }
  ],
  activity: [
    "3 new player nominations this week",
    "Degrowth Futures now leading the vote",
    "Translation proposal reached threshold"
  ]
};

const DAO_PLAYER_POOL_SEED = "gc-dao-player-pool-v1";
const DAO_PLAYER_SUMMARY_SEED = "gc-dao-player-summary-balance-v1";

const DASHBOARD_DATA = {
  featuredSession: {
    title: "Next Game Commons Session",
    theme: "Platform Cooperativism",
    eventLabel: "Monthly online session",
    countdownTarget: "2026-05-28T18:00:00Z",
    description:
      "Commons voting sets the theme and player pool, while curators shape the final decks. Card submissions remain open until the facilitation pack is locked."
  },
  deadlines: [
    {
      key: "theme-vote",
      label: "Theme vote",
      status: "open",
      date: "2026-05-16T23:59:00Z",
      helper: "Final days to align the shared monthly focus."
    },
    {
      key: "player-selection",
      label: "Player selection",
      status: "open",
      date: "2026-05-20T23:59:00Z",
      helper: "Nominate and support participants for the next table."
    },
    {
      key: "open-call",
      label: "Open call for cards",
      status: "upcoming",
      date: "2026-05-22T23:59:00Z",
      helper: "Submit fresh prompts and updates from current practice."
    },
    {
      key: "session-date",
      label: "Next session / play date",
      status: "upcoming",
      date: "2026-05-28T18:00:00Z",
      helper: "Live online playthrough with documented outcomes."
    }
  ],
  featuredCards: {
    totalNewThisMonth: 12,
    recentlyUpdatedProfiles: 9,
    openCallSubmissions: 7
  },
  featuredEdition: {
    title: "Liberal vs. Radical Abundance",
    note: "Edition draft in progress",
    updatedAt: "2026-03-30T13:00:00Z"
  },
  inPersonEvents: [
    {
      id: "event-republica-2026",
      title: "re:publica 2026",
      meta: "Berlin · May 18–20, 2026",
      description: "Game-Changers game show session at re:publica.",
      url: "https://re-publica.com/de/session/game-changers-game-show"
    },
    {
      id: "event-voidspace-2026",
      title: "Voidspace Live 2026",
      meta: "London · June 6–7, 2026",
      description: "Game-Changers session as part of Voidspace Live.",
      url: "https://voidspacezine.com/voidspace-live-2026-show-strand/#gamechangers"
    }
  ]
};

const DISCURSIVE_RELATIONSHIP_MAP = window.GC_DISCURSIVE_BATTLEGROUND_MAP || {};

const discursiveState = {
  mode: "buzzword",
  search: "",
  buzzwordFilter: "all",
  arenaFilter: "all",
  selectedBuzzwordId: null,
  selectedArenaId: null,
  expandedBuzzwords: new Set()
};

// Local-only seed data for the Open Patronage Gallery. This stays isolated from shared state.
const openPatronageEntries = [
  {
    id: "pat-01",
    title: "Extractive Lock-In",
    patronageType: "challenge",
    artistName: "Lina Sørensen",
    status: "seeking_support",
    currentSupport: 120,
    artistTarget: 300,
    artistCap: 600,
    supporterCount: 28,
    sourceType: "commissioned",
    minSupporters: 12,
    suggestedContribution: 25,
    coreSupportersTarget: 12,
    currentSupporters: 28,
    imagePath: "../assets/cards/Open Patronage Gallery/extractive lock-in.png",
    description: "Resource extraction and sunk-cost infrastructures keep destructive systems politically entrenched."
  },
  {
    id: "pat-02",
    title: "Mutual Aid Infrastructures",
    patronageType: "intervention",
    artistName: "Taye Okafor",
    status: "seeking_support",
    currentSupport: 180,
    artistTarget: 450,
    artistCap: 750,
    supporterCount: 33,
    sourceType: "community_submission",
    minSupporters: 15,
    suggestedContribution: 30,
    coreSupportersTarget: 15,
    currentSupporters: 33,
    imagePath: "../assets/cards/Open Patronage Gallery/mutual aid infrastructures.png",
    description: "Distributed mutual-aid networks emerge that provide food, care, and logistics outside traditional market systems."
  },
  {
    id: "pat-03",
    title: "Climate Shock Window",
    patronageType: "wildcard",
    artistName: "Mina Duarte",
    status: "seeking_support",
    currentSupport: 75,
    artistTarget: 250,
    artistCap: 500,
    supporterCount: 19,
    sourceType: "commissioned",
    minSupporters: 10,
    suggestedContribution: 25,
    coreSupportersTarget: 10,
    currentSupporters: 19,
    imagePath: "../assets/cards/Open Patronage Gallery/climate shock window.png",
    description: "A sudden climate disruption forces all actors to improvise responses under severe time pressure."
  },
  {
    id: "pat-04",
    title: "Platform Capture",
    patronageType: "challenge",
    artistName: "Farid El-Baz",
    status: "funded",
    currentSupport: 360,
    artistTarget: 360,
    artistCap: 540,
    supporterCount: 41,
    sourceType: "community_submission",
    minSupporters: 12,
    suggestedContribution: 30,
    coreSupportersTarget: 12,
    currentSupporters: 41,
    imagePath: "../assets/cards/Open Patronage Gallery/platform capture.png",
    description: "Digital infrastructures that could serve the commons are captured by platform monopolies and private gatekeepers."
  },
  {
    id: "pat-05",
    title: "Cooperative Threshold",
    patronageType: "intervention",
    artistName: "Ivy Nakamura",
    status: "funded",
    currentSupport: 410,
    artistTarget: 400,
    artistCap: 650,
    supporterCount: 37,
    sourceType: "commissioned",
    minSupporters: 16,
    suggestedContribution: 25,
    coreSupportersTarget: 16,
    currentSupporters: 37,
    imagePath: "../assets/cards/Open Patronage Gallery/cooperative threshold.png",
    description: "A critical mass of people begins forming worker and community cooperatives, making cooperative ownership a viable mainstream path."
  },
  {
    id: "pat-06",
    title: "Crisis Rehearsal",
    patronageType: "wildcard",
    artistName: "Noah Velasquez",
    status: "funded",
    currentSupport: 290,
    artistTarget: 280,
    artistCap: 520,
    supporterCount: 24,
    sourceType: "community_submission",
    minSupporters: 14,
    suggestedContribution: 20,
    coreSupportersTarget: 14,
    currentSupporters: 24,
    imagePath: "../assets/cards/Open Patronage Gallery/crisis rehearsal.png",
    description: "A simulated crisis exercise exposes vulnerabilities in existing systems and forces actors to rethink their strategies."
  },
  {
    id: "pat-07",
    title: "Growth Dependency",
    patronageType: "challenge",
    artistName: "Mara Gentili",
    status: "released",
    currentSupport: 520,
    artistTarget: 500,
    artistCap: 800,
    supporterCount: 55,
    sourceType: "commissioned",
    minSupporters: 20,
    suggestedContribution: 25,
    coreSupportersTarget: 20,
    currentSupporters: 55,
    imagePath: "../assets/cards/Open Patronage Gallery/growth dependency.png",
    description: "Institutions remain dependent on growth metrics even when ecological and social systems are breaking down."
  },
  {
    id: "pat-08",
    title: "Post-Growth Signal",
    patronageType: "intervention",
    artistName: "Andre Petrov",
    status: "released",
    currentSupport: 610,
    artistTarget: 580,
    artistCap: 900,
    supporterCount: 62,
    sourceType: "commissioned",
    minSupporters: 20,
    suggestedContribution: 29,
    coreSupportersTarget: 20,
    currentSupporters: 62,
    imagePath: "../assets/cards/Open Patronage Gallery/post-growth signal.png",
    description: "A collaborative mapping effort reveals the scale and diversity of commons-based initiatives across regions."
  },
  {
    id: "pat-09",
    title: "Narrative Breakdown",
    patronageType: "challenge",
    artistName: "Jules Makani",
    status: "released",
    currentSupport: 455,
    artistTarget: 420,
    artistCap: 780,
    supporterCount: 48,
    sourceType: "community_submission",
    minSupporters: 14,
    suggestedContribution: 30,
    coreSupportersTarget: 14,
    currentSupporters: 48,
    imagePath: "../assets/cards/Open Patronage Gallery/narrative breakdown.png",
    description: "Competing media narratives fracture collective reality and make coordinated transformation harder."
  },
  {
    id: "pat-10",
    title: "Atmospheric Relay",
    patronageType: "wildcard",
    artistName: "Sasha Kim",
    status: "seeking_support",
    currentSupport: 95,
    artistTarget: 260,
    artistCap: 520,
    supporterCount: 22,
    sourceType: "commissioned",
    minSupporters: 10,
    suggestedContribution: 26,
    coreSupportersTarget: 10,
    currentSupporters: 22,
    imagePath: "../assets/cards/Open Patronage Gallery/atmospheric relay.png",
    description: "Speculative relay kites carrying air-quality sensors across estuaries."
  },
  {
    id: "pat-11",
    title: "Meshwork Remedies",
    patronageType: "intervention",
    artistName: "Paula Rios",
    status: "funded",
    currentSupport: 340,
    artistTarget: 340,
    artistCap: 640,
    supporterCount: 31,
    sourceType: "community_submission",
    minSupporters: 17,
    suggestedContribution: 20,
    coreSupportersTarget: 17,
    currentSupporters: 31,
    imagePath: "../assets/cards/Open Patronage Gallery/meshwork remedies.png",
    description: "Visual recipes for mutual aid clinics sharing diagnostics over mesh."
  }
];

let patronageFilter = "all";
let patronageDetail = null;
const patronageFilters = [
  { value: "all", label: "All" },
  { value: "challenge", label: "Challenge" },
  { value: "intervention", label: "Intervention" },
  { value: "wildcard", label: "Wildcard" },
  { value: "seeking_support", label: "Seeking Support" },
  { value: "funded", label: "Funded" },
  { value: "released", label: "Released" }
];

function hashSeedFromString(value = "") {
  let hash = 0;
  const str = String(value);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) || 1;
}

function createSeededRng(seedValue) {
  let seed = seedValue % 2147483647;
  if (seed <= 0) seed += 2147483646;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function seededInt(rng, min, max) {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  return Math.round(low + rng() * (high - low));
}

function seededSupportValues(entry = {}) {
  const rng = createSeededRng(hashSeedFromString(entry.id));
  const status = entry.status || "seeking_support";
  let slotPrice = seededInt(rng, 10, 25);
  if (slotPrice < 10) slotPrice = 10;
  if (slotPrice > 25) slotPrice = 25;

  let totalSlots = 12;
  let target = 0;
  let cap = 0;
  let currentSupport = 0;
  let supporters = 0;

  if (status === "seeking_support") {
    totalSlots = seededInt(rng, 8, 16);
    target = totalSlots * slotPrice;
    currentSupport = Math.round(target * (0.28 + rng() * 0.48));
    currentSupport = Math.min(currentSupport, target - Math.max(slotPrice, 10));
    cap = Math.round(target * (1.5 + rng() * 0.4));
    supporters = Math.max(1, Math.round(currentSupport / slotPrice));
  } else if (status === "funded") {
    totalSlots = seededInt(rng, 10, 18);
    target = totalSlots * slotPrice;
    cap = Math.round(target * (1.35 + rng() * 0.45));
    currentSupport = Math.round(target * (1.02 + rng() * 0.25));
    currentSupport = Math.min(currentSupport, Math.round(cap * (0.92 + rng() * 0.04)));
    supporters = Math.max(totalSlots, Math.round(currentSupport / slotPrice));
  } else {
    totalSlots = seededInt(rng, 12, 20);
    target = totalSlots * slotPrice;
    cap = Math.round(target * (1.4 + rng() * 0.5));
    currentSupport = Math.round(cap * (1.02 + rng() * 0.14));
    supporters = Math.max(totalSlots, Math.round(currentSupport / slotPrice));
  }

  return {
    suggestedContribution: slotPrice,
    minSupporters: totalSlots,
    coreSupportersTarget: totalSlots,
    currentSupporters: supporters,
    supporterCount: supporters,
    artistTarget: target,
    artistCap: cap,
    currentSupport
  };
}

function getPatronageDisplayEntry(entry = {}) {
  if (entry.entryKind === "commission") return entry;
  return {
    ...entry,
    ...seededSupportValues(entry)
  };
}

const TYPE_LABELS = {
  challenge: "CHALLENGE",
  intervention: "INTERVENTION",
  wildcard: "WILDCARD"
};

const CARD_LAYOUT = {
  challenge: {
    title: { x: 70, y: 320, maxWidth: 460, font: "700 26px 'Space Grotesk', 'Segoe UI', sans-serif", lineHeight: 32 },
    text: { x: 70, y: 646, topY: 410, maxWidth: 460, font: "400 38px 'Space Grotesk', 'Segoe UI', sans-serif", lineHeight: 46, minLineHeight: 36, maxLines: 8, maxHeight: 328, minFontSize: 32 },
    source: { x: 70, y: 780, maxWidth: 460, font: "600 20px 'Space Grotesk', 'Segoe UI', sans-serif", lineHeight: 24 }
  },
  intervention: {
    title: { x: 70, y: 320, maxWidth: 460, font: "700 26px 'Space Grotesk', 'Segoe UI', sans-serif", lineHeight: 32 },
    text: { x: 70, y: 646, topY: 410, maxWidth: 460, font: "400 38px 'Space Grotesk', 'Segoe UI', sans-serif", lineHeight: 46, minLineHeight: 36, maxLines: 8, maxHeight: 328, minFontSize: 32 },
    source: { x: 70, y: 780, maxWidth: 460, font: "600 20px 'Space Grotesk', 'Segoe UI', sans-serif", lineHeight: 24 }
  },
  wildcard: {
    title: { x: 70, y: 320, maxWidth: 460, font: "700 26px 'Space Grotesk', 'Segoe UI', sans-serif", lineHeight: 32 },
    text: { x: 70, y: 646, topY: 410, maxWidth: 460, font: "400 38px 'Space Grotesk', 'Segoe UI', sans-serif", lineHeight: 46, minLineHeight: 36, maxLines: 8, maxHeight: 328, minFontSize: 32 },
    source: { x: 70, y: 780, maxWidth: 460, font: "600 20px 'Space Grotesk', 'Segoe UI', sans-serif", lineHeight: 24 }
  }
};

const STORAGE_KEYS = {
  private: "gcs:privateCardIds",
  savedVocabulary: "gc_saved_vocabulary",
  userCards: "gc_user_cards",
  decks: "gc_decks",
  customBuzzwords: "gc_custom_buzzwords",
  customArenas: "gc_custom_arenas",
  boards: "gc_boards",
  editions: "gc_editions",
  historicalEditions: "gc_historical_editions",
  simulatorSessions: "gc_simulator_sessions",
  simulatorCurrentSession: "gc_simulator_current_session"
};

const STRUCTURED_SESSION_FILES = [
  {
    id: "panke-gallery-edition",
    jsonPath: "../assets/edition/past editions/panke gallery edition/panke-gallery-edition.json",
    assetsBasePath: "../assets/edition/past editions/panke gallery edition",
    sessionContext: "Panke Gallery - Berlin, 28.10.2023",
    sessionAliases: [
      "Panke Gallery - Berlin, 28.10.2023",
      "panke.gallery Edition",
      "Panke Gallery Edition"
    ]
  },
  {
    id: "regen-alliances-edition",
    jsonPath: "../assets/edition/past editions/regen alliances edition/regen-alliances-edition.json",
    assetsBasePath: "../assets/edition/past editions/regen alliances edition",
    sessionContext: "Regen Alliances - Online, 14.12.2024",
    sessionAliases: [
      "Regen Alliances Edition",
      "Regen Alliances - Online, January 2024"
    ],
    assets: {
      boardImageFile: "regen alliances board image.png",
      eventImageFile: "regen alliances event thumbnail.jpg",
      transcriptFile: "regen alliances edition edited transcript.rtf"
    },
    correctedEventUrl: "https://www.youtube.com/watch?v=JY7u11yxd7c",
    overrides: {
      dateDisplay: "December 14, 2024",
      dateIso: "2024-12-14",
      shortLabel: "Regen Alliances - Online, 14.12.2024"
    }
  }
];

const BOARD_MINIMUMS = {
  2: 8,
  3: 12,
  4: 16,
  6: 24
};

const WEDGE_OVERLAY = {
  buzzword: { top: 0.22, left: 0.5, maxWidth: 0.86 },
  arena1: { top: 0.6, left: 0.32, maxWidth: 0.42 },
  arena2: { top: 0.6, left: 0.68, maxWidth: 0.42 }
};

const state = {
  private: loadArray(STORAGE_KEYS.private),
  savedVocabulary: loadSavedVocabulary(),
  privateFilter: "all",
  cardGalleryFilter: "all",
  cardGalleryTags: [],
  cardGalleryTagPanelOpen: false,
  userCards: loadUserCards(),
  decks: loadDecks(),
  customBuzzwords: loadCustomBuzzwords(),
  customArenas: loadCustomArenas(),
  boards: loadBoards(),
  editions: loadEditions(),
  historicalEditions: loadHistoricalEditions(),
  deckBuilderType: "challenge",
  activeDeck: null,
  activeBoard: null,
  activeEdition: null,
  activeWedgeIndex: 0,
  activeWedgeSlot: "buzzword",
  galleryFilters: {
    challenge: [],
    intervention: [],
    wildcard: []
  },
  editionGalleryFilter: "all",
  dao: createDaoState(),
  simulator: {
    selectedEditionId: "",
    teamMode: "2v2",
    customPlayers: {
      challenge: 2,
      intervention: 2
    },
    manualSetup: {
      startCardsPerPlayer: 2,
      sharedCards: 0,
      drawRule: "none"
    },
    handVisibility: "closed",
    distribution: "standard",
    playerNames: {
      challenge: "",
      intervention: ""
    },
    currentSessionId: loadSimulatorCurrentSessionId()
  }
};

let cardsById = new Map(getAllCards().map((card) => [card.id, card]));
let activeCardId = null;
let modalVariantImages = [];
let modalVariantIndex = 0;
const templateCache = new Map();
let activeEditionDetail = null;

function cloneList(list = []) {
  return (list || []).map((item) => ({ ...item }));
}

// Deck export pipeline: generate A4 landscape PDF with a 4x2 grid of card visuals.
function getDeckExportBaseName(deck) {
  const name = sanitizeFileName(deck?.name || "untitled-deck");
  const type = sanitizeFileName(deck?.type || "deck");
  return `${name}_${type}-deck_A4-landscape`;
}

function getDeckBackImagePath(type) {
  const normalized = normalizeType(type);
  if (normalized === "challenge") return "../assets/cards/Challenge/Challenge_Back.jpg";
  if (normalized === "intervention") return "../assets/cards/Intervention/Intervention_Back.jpg";
  return "../assets/cards/Wildcard/Wildcard_Back.jpg";
}

function getEditionExportBaseName(edition) {
  const name = sanitizeFileName(edition?.name || "untitled-edition");
  return name || "edition";
}

async function addDeckSectionToPdf(pdf, deck, options = {}) {
  if (!deck || !deck.cardIds || !deck.cardIds.length) return;

  const cards = deck.cardIds
    .map((id) => cardsById.get(id))
    .filter(Boolean);
  if (!cards.length) return;

  if (typeof pdf.getNumberOfPages === "function" && pdf.getNumberOfPages() === 0) {
    pdf.addPage();
  }

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = options.margin ?? 10;
  const gap = options.gap ?? 4;
  const cols = 4;
  const rows = 2;
  const slotW = (pageW - margin * 2 - gap * (cols - 1)) / cols;
  const slotH = (pageH - margin * 2 - gap * (rows - 1)) / rows;

  if (options.includeHeader) {
    if (options.startOnNewPage !== false) {
      pdf.addPage();
    }
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pageW, pageH, "F");
    pdf.setTextColor(20, 24, 32);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text(options.headerTitle || "Deck", pageW / 2, pageH / 2, { align: "center" });
  }

  const backImagePath = getDeckBackImagePath(deck.type);
  const backDataUrl = await loadImageAsDataUrl(backImagePath);
  const backImg = backDataUrl ? await loadImageElement(backDataUrl) : null;

  let index = 0;
  let pageIndex = 0;

  while (index < cards.length) {
    if (pageIndex > 0 || options.includeHeader) pdf.addPage();
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pageW, pageH, "F");

    const pageCards = [];
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const card = cards[index];
        if (!card) break;
        pageCards.push(card);
        const imagePath = getCardImage(card);
        try {
          const dataUrl = await loadImageAsDataUrl(imagePath);
          if (!dataUrl) throw new Error("Missing card image");
          const img = await loadImageElement(dataUrl);
          const ratio = img.width / img.height || 1;
          let drawW = slotW;
          let drawH = slotW / ratio;
          if (drawH > slotH) {
            drawH = slotH;
            drawW = slotH * ratio;
          }
          const x = margin + col * (slotW + gap) + (slotW - drawW) / 2;
          const y = margin + row * (slotH + gap) + (slotH - drawH) / 2;
          pdf.addImage(dataUrl, "PNG", x, y, drawW, drawH);
        } catch (error) {
          console.warn("Failed to load card image", card?.id, error);
        }
        index += 1;
      }
    }

    if (backImg && backDataUrl) {
      pdf.addPage();
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pageW, pageH, "F");
      const ratio = backImg.width / backImg.height || 1;
      for (let slot = 0; slot < pageCards.length; slot += 1) {
        const row = Math.floor(slot / cols);
        const col = slot % cols;
        let drawW = slotW;
        let drawH = slotW / ratio;
        if (drawH > slotH) {
          drawH = slotH;
          drawW = slotH * ratio;
        }
        const x = margin + col * (slotW + gap) + (slotW - drawW) / 2;
        const y = margin + row * (slotH + gap) + (slotH - drawH) / 2;
        pdf.addImage(backDataUrl, "JPEG", x, y, drawW, drawH);
      }
    }

    pageIndex += 1;
    options.includeHeader = false;
  }
}

function loadImageAsDataUrl(src) {
  if (!src) return Promise.resolve(null);
  if (String(src).startsWith("data:")) return Promise.resolve(src);
  return fetch(src)
    .then((response) => response.ok ? response.blob() : Promise.reject(new Error("Image fetch failed")))
    .then((blob) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Image read failed"));
      reader.readAsDataURL(blob);
    }));
}

function loadImageElement(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = dataUrl;
  });
}

async function exportDeckToPdf(deck) {
  if (!deck || !deck.cardIds || !deck.cardIds.length) {
    alert("This deck has no cards to export.");
    return;
  }

  const jspdf = window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF : null;
  if (!jspdf) {
    alert("PDF export is unavailable. Please check the jsPDF library.");
    return;
  }

  const cards = deck.cardIds
    .map((id) => cardsById.get(id))
    .filter(Boolean);
  if (!cards.length) {
    alert("No card data found for this deck.");
    return;
  }

  const pdf = new jspdf({ orientation: "landscape", unit: "mm", format: "a4" });
  await addDeckSectionToPdf(pdf, deck, { includeHeader: false });

  const filename = `${getDeckExportBaseName(deck)}.pdf`;
  pdf.save(filename);
}

async function exportEditionDecksToPdf(edition) {
  const jspdf = window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF : null;
  if (!jspdf) {
    throw new Error("PDF export is unavailable. Please check the jsPDF library.");
  }

  if (!edition) {
    throw new Error("No edition selected for export.");
  }

  const decks = [
    findDeckById(edition.challengeDeckId),
    findDeckById(edition.interventionDeckId),
    findDeckById(edition.wildcardDeckId)
  ];

  if (decks.some((deck) => !deck || !deck.cardIds?.length)) {
    throw new Error("Select a challenge, intervention, and wildcard deck with cards before exporting.");
  }

  const pdf = new jspdf({ orientation: "landscape", unit: "mm", format: "a4" });

  const labels = ["Challenge deck", "Intervention deck", "Wildcard deck"];
  for (let i = 0; i < decks.length; i += 1) {
    const deck = decks[i];
    await addDeckSectionToPdf(pdf, deck, {
      includeHeader: true,
      headerTitle: labels[i],
      startOnNewPage: i !== 0
    });
  }

  const filename = `${getEditionExportBaseName(edition)}_decks.pdf`;
  pdf.save(filename);
}

function getPlayerInitials(player) {
  if (player?.initials) return player.initials;
  const name = (player?.name || "").trim();
  if (!name) return "?";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 3)
    .join("")
    .toUpperCase();
}

function getPlayerRoleTags(player) {
  return player?.roleTags || player?.tags || [];
}

function getPlayerBio(player) {
  return player?.shortBio || player?.bio || "";
}

function getPlayerPreference(player) {
  return player?.preference || player?.teamPreference || "either";
}

function hashStringToInt(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return hash >>> 0;
}

function createSeededRandom(seed) {
  let state = hashStringToInt(String(seed));
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getSeededRoster(players = [], seed, count) {
  const rng = createSeededRandom(seed);
  const list = players.slice();
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, count);
}

function getSeededShuffle(players = [], seed) {
  const rng = createSeededRandom(seed);
  const list = players.slice();
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function seedTeamVotesFromPreference(player = {}) {
  const votes = Number(player.votes) || 0;
  const preference = getPlayerPreference(player).toLowerCase();
  const statusShare = preference === "radical" ? 0.35 : (preference === "statusquo" || preference === "reformist") ? 0.65 : 0.5;
  const statusQuo = Math.max(0, Math.round(votes * statusShare));
  const radical = Math.max(0, votes - statusQuo);
  return { statusQuo, radical };
}

function normalizeTeamVotes(teamVotes) {
  if (!teamVotes) return { statusQuo: 0, radical: 0 };
  return {
    statusQuo: Math.max(0, Number(teamVotes.statusQuo) || 0),
    radical: Math.max(0, Number(teamVotes.radical) || 0)
  };
}

function hydrateDaoPlayer(player) {
  const teamVotes = normalizeTeamVotes(player.teamVotes || seedTeamVotesFromPreference(player));
  return { ...player, teamVotes };
}

function createDaoState() {
  return {
    voteBudget: 10,
    supportBudget: DAO_SEED_DATA.treasury.supportCredits,
    themes: cloneList(DAO_SEED_DATA.themes),
    players: cloneList(DAO_SEED_DATA.players).map(hydrateDaoPlayer),
    pendingPlayers: cloneList(DAO_SEED_DATA.pendingPlayers || []),
    proposals: DAO_SEED_DATA.proposals.map((proposal) => ({
      ...proposal,
      userVotes: 0,
      raised: Number(proposal.raised) || 0,
      target: Number(proposal.target) || Number(proposal.minimumRequired) || 0,
      supporterCount: Number(proposal.supporterCount) || 0,
      carryOverAmount: Number(proposal.carryOverAmount) || 0
    })),
    fundedLastMonth: cloneList(DAO_SEED_DATA.fundedLastMonth),
    nominations: [],
    activity: [...DAO_SEED_DATA.activity],
    treasury: { ...DAO_SEED_DATA.treasury }
  };
}

function loadArray(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn("Unable to read from localStorage", error);
    return [];
  }
}

function loadCustomList(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn("Unable to read custom list", error);
    return [];
  }
}

function saveCustomList(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadSimulatorSessions() {
  return loadCustomList(STORAGE_KEYS.simulatorSessions);
}

function saveSimulatorSessions(list) {
  saveCustomList(STORAGE_KEYS.simulatorSessions, list);
}

function loadSimulatorCurrentSessionId() {
  try {
    return localStorage.getItem(STORAGE_KEYS.simulatorCurrentSession) || "";
  } catch (error) {
    console.warn("Unable to read simulator session", error);
    return "";
  }
}

function saveSimulatorCurrentSessionId(value) {
  try {
    if (!value) {
      localStorage.removeItem(STORAGE_KEYS.simulatorCurrentSession);
      return;
    }
    localStorage.setItem(STORAGE_KEYS.simulatorCurrentSession, value);
  } catch (error) {
    console.warn("Unable to save simulator session", error);
  }
}

function normalizeCardVisibility(card = {}) {
  if (card.visibility === "commons") return "commons";
  if (card.visibility === "private") return "private";
  if (card.isUserCreated) {
    return card.sharingStatus === "commons_pending" ? "commons" : "private";
  }
  return "commons";
}

function normalizeEditionVisibility(edition = {}) {
  if (edition.visibility === "commons") return "commons";
  if (edition.visibility === "private") return "private";
  if (edition.sharingStatus === "commons_pending") return "commons";
  return "private";
}

function normalizeEditionSharingStatus(edition = {}) {
  if (edition.sharingStatus) return edition.sharingStatus;
  if (edition.visibility === "commons") return "commons_pending";
  return "private";
}

function normalizeEditionRecord(edition = {}) {
  const sharingStatus = normalizeEditionSharingStatus(edition);
  const visibility = normalizeEditionVisibility({ ...edition, sharingStatus });
  return { ...edition, sharingStatus, visibility };
}

function normalizeSavedVocabularyEntry(entry = {}) {
  const type = entry?.type === "transition_arena" ? "transition_arena" : "buzzword";
  const name = (entry?.name || entry?.label || entry?.title || "").trim();
  const id = String(entry?.id || "").trim();
  if (!id || !name) return null;
  const sourceType = entry?.sourceType || (entry?.visibility === "commons" ? "commons" : entry?.visibility === "private" ? "private" : "system");
  return {
    id,
    type,
    name,
    sourceType,
    createdBy: entry?.createdBy ?? null,
    createdAt: entry?.createdAt || null,
    savedAt: entry?.savedAt || new Date().toISOString(),
    visibility: entry?.visibility || (sourceType === "system" ? null : sourceType),
    source: entry?.source || null,
    status: entry?.status || null
  };
}

function loadSavedVocabulary() {
  const parsed = loadCustomList(STORAGE_KEYS.savedVocabulary);
  const normalized = parsed.map(normalizeSavedVocabularyEntry).filter(Boolean);
  const deduped = [];
  const seen = new Set();
  normalized.forEach((entry) => {
    const key = `${entry.type}:${entry.id}`;
    if (seen.has(key)) return;
    seen.add(key);
    deduped.push(entry);
  });
  if (JSON.stringify(parsed) !== JSON.stringify(deduped)) {
    saveSavedVocabulary(deduped);
  }
  return deduped;
}

function saveSavedVocabulary(list = state.savedVocabulary) {
  saveCustomList(STORAGE_KEYS.savedVocabulary, list);
}

function normalizeDiscursiveAssociations(list = []) {
  const seen = new Set();
  return (list || []).reduce((acc, item) => {
    const value = String(item || "").trim();
    if (!value || seen.has(value)) return acc;
    seen.add(value);
    acc.push(value);
    return acc;
  }, []);
}

function normalizeCustomDiscursiveEntry(entry, kind) {
  const trimmedName = (entry?.name || "").trim();
  const isBuzzword = kind === "buzzword";
  const type = isBuzzword ? "buzzword" : "transition_arena";
  const visibility = entry?.visibility === "commons" ? "commons" : "private";
  return {
    ...entry,
    id: entry?.id || slugifyName(trimmedName, isBuzzword ? "buzzword" : "arena"),
    name: trimmedName,
    imagePath: entry?.imagePath || null,
    isCustom: true,
    type,
    visibility,
    source: entry?.source || "board_builder",
    createdAt: entry?.createdAt || new Date().toISOString(),
    createdBy: entry?.createdBy ?? "user",
    status: entry?.status || (visibility === "commons" ? "shared" : "private"),
    associations: normalizeDiscursiveAssociations(entry?.associations || [])
  };
}

function loadUserCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.userCards);
    const parsed = raw ? JSON.parse(raw) : [];
    const blockedTitles = new Set(["anticipedia", "platform lock-in spiral"]);
    let changed = false;
    const filtered = parsed.filter((card) => {
      const title = (card?.title || "").toLowerCase();
      const isBlocked = blockedTitles.has(title);
      return !(isBlocked && card?.isUserCreated);
    }).map((card) => {
      const normalizedType = normalizeType(card?.type);
      const normalizedVisibility = normalizeCardVisibility(card);
      if (normalizedType !== card?.type || normalizedVisibility !== card?.visibility) changed = true;
      return { ...card, type: normalizedType, visibility: normalizedVisibility };
    });
    if (filtered.length !== parsed.length || changed) {
      saveUserCards(filtered);
    }
    return filtered;
  } catch (error) {
    console.warn("Unable to read user cards", error);
    return [];
  }
}

function saveArray(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function saveUserCards(cards) {
  localStorage.setItem(STORAGE_KEYS.userCards, JSON.stringify(cards));
}

function loadDecks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.decks);
    const parsed = raw ? JSON.parse(raw) : [];
    const migrated = [];
    let changed = false;

    parsed.forEach((deck) => {
      if (deck.cardIds && deck.type) {
        migrated.push(deck);
      } else if (deck.challengeCardIds || deck.interventionCardIds || deck.wildcardCardIds) {
        changed = true;
        const baseName = deck.name || "Untitled Deck";
        const createdAt = deck.createdAt || new Date().toISOString();
        const updatedAt = deck.updatedAt || createdAt;
        const boardSize = deck.boardSize || 4;
        ["challenge", "intervention", "wildcard"].forEach((type) => {
          const ids = deck[`${type}CardIds`] || [];
          if (ids.length) {
            migrated.push({
              id: `deck-${type}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
              name: `${baseName} (${type})`,
              type,
              boardSize,
              cardIds: ids,
              createdAt,
              updatedAt
            });
          }
        });
      }
    });

    if (changed) {
      saveDecks(migrated);
      return migrated;
    }

    return parsed;
  } catch (error) {
    console.warn("Unable to read decks", error);
    return [];
  }
}

function saveDecks(decks) {
  localStorage.setItem(STORAGE_KEYS.decks, JSON.stringify(decks));
}

function loadCustomBuzzwords() {
  const parsed = loadCustomList(STORAGE_KEYS.customBuzzwords);
  const normalized = parsed.map((entry) => normalizeCustomDiscursiveEntry(entry, "buzzword"));
  if (JSON.stringify(parsed) !== JSON.stringify(normalized)) {
    saveCustomBuzzwords(normalized);
  }
  return normalized;
}

function saveCustomBuzzwords(list) {
  saveCustomList(STORAGE_KEYS.customBuzzwords, list);
}

function loadCustomArenas() {
  const parsed = loadCustomList(STORAGE_KEYS.customArenas);
  const normalized = parsed.map((entry) => normalizeCustomDiscursiveEntry(entry, "arena"));
  if (JSON.stringify(parsed) !== JSON.stringify(normalized)) {
    saveCustomArenas(normalized);
  }
  return normalized;
}

function saveCustomArenas(list) {
  saveCustomList(STORAGE_KEYS.customArenas, list);
}

function normalizeSessionKey(value) {
  return (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function resolveStructuredPath(path) {
  return path ? encodeURI(path) : "";
}

function buildStructuredAssetUrl(basePath, fileName) {
  if (!basePath || !fileName) return "";
  return encodeURI(`${basePath}/${fileName}`);
}

function parseContextDate(value) {
  if (!value) return null;
  const direct = new Date(value);
  if (!Number.isNaN(direct.getTime())) return direct.toISOString();
  const match = value.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (match) {
    const day = match[1].padStart(2, "0");
    const month = match[2].padStart(2, "0");
    const year = match[3];
    return new Date(`${year}-${month}-${day}T00:00:00Z`).toISOString();
  }
  return null;
}

function parseDocumentedSessionContext(context) {
  const trimmed = (context || "").trim();
  if (!trimmed) return { title: "", location: "", date: "", dateIso: null };
  const [namePart, ...rest] = trimmed.split(" - ");
  const name = (namePart || "").trim();
  const remainder = rest.join(" - ").trim();
  let location = "";
  let date = "";
  if (remainder) {
    const parts = remainder.split(",").map((part) => part.trim()).filter(Boolean);
    if (parts.length > 1) {
      date = parts[parts.length - 1];
      location = parts.slice(0, -1).join(", ");
    } else {
      location = remainder;
    }
  }
  const combinedLocation = [name, location].filter(Boolean).join(", ");
  return {
    title: name || trimmed,
    location: combinedLocation || location || name || "",
    date,
    dateIso: parseContextDate(date)
  };
}

function getDocumentedUseSummary(sessionKey) {
  const summary = {
    cardsUsed: new Set(),
    documentedUseCount: 0,
    players: new Set(),
    teams: new Set()
  };

  builtInCardManifest.forEach((card) => {
    const uses = Array.isArray(card.documentedUses) ? card.documentedUses : [];
    uses.forEach((use) => {
      const key = use?.sessionKey || normalizeSessionKey(use?.context || "");
      if (!key || key !== sessionKey) return;
      summary.cardsUsed.add(card.id);
      summary.documentedUseCount += 1;
      if (use.playedBy) summary.players.add(use.playedBy);
      if (use.team) summary.teams.add(use.team);
    });
  });

  return {
    cardsUsed: Array.from(summary.cardsUsed),
    documentedUseCount: summary.documentedUseCount,
    players: Array.from(summary.players).sort((a, b) => a.localeCompare(b)),
    teams: Array.from(summary.teams).sort((a, b) => a.localeCompare(b))
  };
}

function mapStructuredSessionToEntry(data, meta) {
  if (!data || !data.identity) return null;
  const slug = data.identity.slug || meta?.id || "documented-session";
  const sessionContext = meta?.sessionContext || data.identity.session_context || "";
  const sessionKey = normalizeSessionKey(sessionContext || data.identity.session_key || slug);
  const sessionAliases = (meta?.sessionAliases || []).filter(Boolean);
  const summary = getDocumentedUseSummary(sessionKey);
  const boardWedges = Array.isArray(data.board?.wedges)
    ? data.board.wedges.map((wedge) => ({
      buzzword: wedge?.buzzword || "",
      arenas: Array.isArray(wedge?.transition_arenas) ? wedge.transition_arenas.filter(Boolean) : []
    }))
    : [];

  const participantTeams = Array.isArray(data.participants?.teams)
    ? data.participants.teams.map((team) => ({
      name: team?.name || "",
      players: Array.isArray(team?.players) ? team.players.filter(Boolean) : []
    }))
    : [];

  const allPlayers = participantTeams.flatMap((team) => team.players);
  const teamNames = participantTeams.map((team) => team.name).filter(Boolean);
  const dateDisplay = meta?.overrides?.dateDisplay || data.timing?.date_display || data.timing?.date_iso || "";
  const dateIso = meta?.overrides?.dateIso || data.timing?.date_iso || parseContextDate(dateDisplay);

  const assetOverrides = meta?.assets || {};
  const boardImageFile = data.assets?.board_image_file || assetOverrides.boardImageFile || "";
  const eventImageFile = data.assets?.event_image_file || assetOverrides.eventImageFile || "";
  const transcriptFile = data.assets?.transcript_file
    || data.assets?.edited_transcript_file
    || assetOverrides.transcriptFile
    || "";
  const eventUrl = meta?.correctedEventUrl || data.links?.event_url || data.documented_play?.event_url || "";
  const extrasUrl = data.links?.extras_url || "";

  return {
    id: `historical-${slug}`,
    sessionKey,
    sessionAliases,
    title: data.identity.title || "Untitled Documented Session",
    date: dateDisplay,
    dateIso,
    location: data.location?.context || "",
    boardSize: Number(data.board?.size_wedges) || null,
    boardWedges,
    description: data.summary?.short_description || "",
    notes: data.summary?.notes || "",
    boardImage: buildStructuredAssetUrl(meta?.assetsBasePath, boardImageFile),
    eventImage: buildStructuredAssetUrl(meta?.assetsBasePath, eventImageFile),
    transcript: buildStructuredAssetUrl(meta?.assetsBasePath, transcriptFile),
    links: {
      eventUrl,
      extrasUrl
    },
    credits: data.credits || {},
    documentedPlay: data.documented_play || {},
    shortLabel: meta?.overrides?.shortLabel || "",
    teams: teamNames,
    participantTeams,
    players: allPlayers,
    cardsUsed: summary.cardsUsed,
    documentedUseCount: summary.documentedUseCount,
    createdAt: dateIso || null,
    updatedAt: dateIso || null,
    editionKind: "historical"
  };
}

async function loadStructuredSessions() {
  const entries = [];
  for (const meta of STRUCTURED_SESSION_FILES) {
    if (!meta?.jsonPath) continue;
    try {
      const response = await fetch(resolveStructuredPath(meta.jsonPath));
      if (!response.ok) {
        console.warn("Unable to load session JSON", meta.jsonPath, response.status);
        continue;
      }
      const data = await response.json();
      const entry = mapStructuredSessionToEntry(data, meta);
      if (entry) entries.push(entry);
    } catch (error) {
      console.warn("Unable to load session JSON", meta.jsonPath, error);
    }
  }
  return entries;
}

function mergeStructuredSessions(existing = [], structured = []) {
  const merged = [...existing];
  structured.forEach((entry) => {
    if (!entry) return;
    const matchIndex = merged.findIndex((item) => {
      if (!item) return false;
      if (item.sessionKey && entry.sessionKey && item.sessionKey === entry.sessionKey) return true;
      const candidate = normalizeSessionKey(item.title || item.name || item.id || "");
      return candidate && candidate === entry.sessionKey;
    });
    if (matchIndex >= 0) {
      const prior = merged[matchIndex];
      const next = { ...prior, ...entry, editionKind: "historical" };
      if (!entry.notes && prior?.notes) next.notes = prior.notes;
      if (!entry.description && prior?.description) next.description = prior.description;
      merged[matchIndex] = next;
    } else {
      merged.push(entry);
    }
  });

  const aliasGroups = structured.map((entry) => {
    const aliases = new Set();
    (entry.sessionAliases || []).forEach((alias) => {
      const key = normalizeSessionKey(alias);
      if (key) aliases.add(key);
    });
    if (entry.sessionKey) aliases.add(entry.sessionKey);
    const titleKey = normalizeSessionKey(entry.title || "");
    if (titleKey) aliases.add(titleKey);
    return { entry, aliases };
  });

  return merged.filter((item) => {
    if (!item) return false;
    return !aliasGroups.some(({ entry, aliases }) => {
      if (item.id === entry.id) return false;
      if (item.sessionKey && entry.sessionKey && item.sessionKey === entry.sessionKey) return true;
      const candidate = normalizeSessionKey(item.sessionKey || item.title || item.name || item.id || "");
      return candidate && aliases.has(candidate);
    });
  });
}

function deriveDocumentedSessionEntries(cards = []) {
  const sessions = new Map();
  cards.forEach((card) => {
    const uses = Array.isArray(card.documentedUses) ? card.documentedUses : [];
    uses.forEach((use) => {
      const context = (use.context || "").trim();
      if (!context) return;
      const key = normalizeSessionKey(context);
      if (!key) return;
      let session = sessions.get(key);
      if (!session) {
        const parsed = parseDocumentedSessionContext(context);
        session = {
          id: `historical-${key}`,
          sessionKey: key,
          title: parsed.title || context,
          date: parsed.date || "",
          location: parsed.location || "",
          description: "",
          notes: "",
          boardImage: "",
          eventImage: "",
          players: new Set(),
          teams: new Set(),
          cardsUsed: new Set(),
          documentedUseCount: 0,
          createdAt: parsed.dateIso,
          updatedAt: parsed.dateIso,
          editionKind: "historical"
        };
        sessions.set(key, session);
      }
      if (use.playedBy) session.players.add(use.playedBy);
      if (use.team) session.teams.add(use.team);
      session.cardsUsed.add(card.id);
      session.documentedUseCount += 1;
    });
  });

  return Array.from(sessions.values()).map((session) => ({
    ...session,
    players: Array.from(session.players).sort((a, b) => a.localeCompare(b)),
    teams: Array.from(session.teams).sort((a, b) => a.localeCompare(b)),
    cardsUsed: Array.from(session.cardsUsed),
    documentedUseCount: session.documentedUseCount
  }));
}

function loadHistoricalEditions() {
  const parsed = loadCustomList(STORAGE_KEYS.historicalEditions);
  const seeded = deriveDocumentedSessionEntries(builtInCardManifest);
  const knownKeys = new Set(
    parsed.map((entry) => normalizeSessionKey(entry?.title || entry?.name || entry?.id || ""))
  );
  const merged = [...parsed];
  seeded.forEach((entry) => {
    const key = normalizeSessionKey(entry.title || entry.id || "");
    if (!key || knownKeys.has(key)) return;
    merged.push(entry);
    knownKeys.add(key);
  });
  if (merged.length !== parsed.length) saveHistoricalEditions(merged);
  return merged;
}

function saveHistoricalEditions(list) {
  saveCustomList(STORAGE_KEYS.historicalEditions, list);
}

async function hydrateStructuredSessions() {
  const structured = await loadStructuredSessions();
  if (!structured.length) return;
  state.historicalEditions = mergeStructuredSessions(state.historicalEditions || [], structured);
  saveHistoricalEditions(state.historicalEditions);
  renderEditionGallery();
  await applyDocumentedSessionMoves(structured);

  if (activeEditionDetail) {
    const match = state.historicalEditions.find((entry) => {
      if (!entry) return false;
      if (activeEditionDetail.id && entry.id === activeEditionDetail.id) return true;
      if (activeEditionDetail.sessionKey && entry.sessionKey === activeEditionDetail.sessionKey) return true;
      return false;
    });
    if (match) openEditionDetail(match);
  }
}

function getSessionCardIdsByType(entry) {
  const sessionKey = entry?.sessionKey || normalizeSessionKey(entry?.title || entry?.id || "");
  const pankeKey = normalizeSessionKey("Panke Gallery - Berlin, 28.10.2023");
  const regenKey = normalizeSessionKey("Regen Alliances - Online, 14.12.2024");
  const useAllPublic = sessionKey && (sessionKey === pankeKey || sessionKey === regenKey);
  const cardIds = useAllPublic
    ? builtInCardManifest.map((card) => card.id)
    : Array.isArray(entry?.cardsUsed) ? entry.cardsUsed : [];
  const byType = {
    challenge: [],
    intervention: [],
    wildcard: []
  };
  cardIds.forEach((id) => {
    const card = cardsById.get(id);
    if (!card) return;
    const normalized = normalizeType(card.type);
    if (byType[normalized]) byType[normalized].push(card.id);
  });
  return byType;
}

function buildBoardFromSession(entry) {
  const size = Number(entry.boardSize) || entry.boardWedges?.length || 4;
  const board = createEmptyBoard(size);
  const sessionKey = entry.sessionKey || normalizeSessionKey(entry.title || entry.id || "");
  board.name = `${entry.title || "Documented Session"} Board`;
  board.sourceSessionKey = sessionKey;
  board.sourceSessionTitle = entry.title || "";
  board.isDerivedFromSession = true;
  const wedges = board.wedges.map((wedge, idx) => {
    const source = entry.boardWedges?.[idx];
    if (!source) return wedge;
    const buzzword = source.buzzword ? ensureCustomBuzzword(source.buzzword) : null;
    const arena1 = source.arenas?.[0] ? ensureCustomArena(source.arenas[0]) : null;
    const arena2 = source.arenas?.[1] ? ensureCustomArena(source.arenas[1]) : null;
    return {
      ...wedge,
      buzzwordId: buzzword?.id || "",
      buzzwordName: buzzword?.name || "",
      buzzwordImagePath: buzzword?.imagePath || "",
      arena1Id: arena1?.id || "",
      arena1Name: arena1?.name || "",
      arena1ImagePath: arena1?.imagePath || "",
      arena2Id: arena2?.id || "",
      arena2Name: arena2?.name || "",
      arena2ImagePath: arena2?.imagePath || ""
    };
  });
  board.wedges = wedges;
  board.updatedAt = new Date().toISOString();
  return board;
}

function buildDeckFromSession(entry, type, cardIds) {
  const deck = createEmptyDeck(type);
  const sessionKey = entry.sessionKey || normalizeSessionKey(entry.title || entry.id || "");
  const label = type.charAt(0).toUpperCase() + type.slice(1);
  deck.name = `${entry.title || "Session"} ${label} Deck (Draft)`;
  deck.boardSize = Number(entry.boardSize) || deck.boardSize;
  deck.cardIds = Array.isArray(cardIds) ? cardIds : [];
  deck.sourceSessionKey = sessionKey;
  deck.sourceSessionTitle = entry.title || "";
  deck.isDerivedFromSession = true;
  deck.updatedAt = new Date().toISOString();
  return deck;
}

function getDerivedBoardForSession(entry) {
  const key = entry?.sessionKey || normalizeSessionKey(entry?.title || entry?.id || "");
  if (!key) return null;
  return (state.boards || []).find((board) => board?.sourceSessionKey === key) || null;
}

function getDerivedDeckForSession(entry, type) {
  const key = entry?.sessionKey || normalizeSessionKey(entry?.title || entry?.id || "");
  if (!key) return null;
  return (state.decks || []).find((deck) => deck?.sourceSessionKey === key && deck?.type === type) || null;
}

function saveDerivedBoardForSession(entry) {
  const existing = getDerivedBoardForSession(entry);
  if (existing) return existing;
  const board = buildBoardFromSession(entry);
  state.boards = [...(state.boards || []), board];
  saveBoards(state.boards);
  renderPrivate();
  return board;
}

function saveDerivedDeckForSession(entry, type, cardIds) {
  const existing = getDerivedDeckForSession(entry, type);
  if (existing) return existing;
  const deck = buildDeckFromSession(entry, type, cardIds);
  state.decks = [...(state.decks || []), deck];
  saveDecks(state.decks);
  renderPrivate();
  return deck;
}

function createPlayableEditionFromSession(entry) {
  if (!entry || entry.editionKind !== "historical") return;
  const board = saveDerivedBoardForSession(entry);
  const byType = getSessionCardIdsByType(entry);
  const challengeDeck = saveDerivedDeckForSession(entry, "challenge", byType.challenge);
  const interventionDeck = saveDerivedDeckForSession(entry, "intervention", byType.intervention);
  const wildcardDeck = saveDerivedDeckForSession(entry, "wildcard", byType.wildcard);

  const draft = createEmptyEdition();
  const description = entry.description || "";
  draft.name = `${entry.title || "Documented Session"} (Draft)`;
  draft.description = description
    ? `${description} (Derived from documented session.)`
    : "Derived from documented session.";
  draft.boardId = board.id;
  draft.challengeDeckId = challengeDeck.id;
  draft.interventionDeckId = interventionDeck.id;
  draft.wildcardDeckId = wildcardDeck.id;
  const teamNames = Array.isArray(entry.participantTeams)
    ? entry.participantTeams.map((team) => team.name).filter(Boolean)
    : [];
  draft.teamAName = teamNames[0] || "";
  draft.teamBName = teamNames[1] || "";
  draft.sourceSessionKey = entry.sessionKey || "";
  draft.sourceSessionTitle = entry.title || "";
  draft.updatedAt = new Date().toISOString();

  setActiveEdition(draft);
  setActiveSection("edition");
  closeEditionDetailModal();
}

function parseTimestampToSeconds(value) {
  if (!value) return null;
  const cleaned = String(value).trim();
  if (!cleaned) return null;
  const parts = cleaned.split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  const numbers = parts.map((part, idx) => {
    const normalized = idx === parts.length - 1 ? part.replace(/[^0-9.]/g, "") : part.replace(/[^0-9]/g, "");
    return Number(normalized);
  });
  if (numbers.some((n) => Number.isNaN(n))) return null;
  if (numbers.length === 2) {
    const [mins, secs] = numbers;
    return mins * 60 + secs;
  }
  const [hours, mins, secs] = numbers;
  return hours * 3600 + mins * 60 + secs;
}

function parseSrtTimestamp(value) {
  if (!value) return null;
  const cleaned = String(value).trim().replace(",", ".");
  const parts = cleaned.split(":");
  if (parts.length !== 3) return null;
  const [hours, mins, secs] = parts;
  const seconds = Number(secs);
  if ([hours, mins, seconds].some((n) => Number.isNaN(Number(n)))) return null;
  return Number(hours) * 3600 + Number(mins) * 60 + seconds;
}

function formatTimestampLabel(value) {
  if (!value) return "";
  const parts = String(value).trim().split(":");
  if (parts.length === 1) return value;
  return parts.map((part) => part.trim().padStart(2, "0")).join(":");
}

function buildTimestampedUrl(url, seconds) {
  if (!url || typeof seconds !== "number") return url || "";
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}t=${Math.max(0, Math.round(seconds))}s`;
}

function rtfToPlainText(rtf) {
  if (!rtf) return "";
  return rtf
    .replace(/\\par[d]?/gi, "\n")
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\u(-?\d+)\??/g, (_, num) => String.fromCharCode((Number(num) + 65536) % 65536))
    .replace(/\\[a-zA-Z]+-?\d* ?/g, "")
    .replace(/[{}]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parseTranscriptSegments(text) {
  if (!text) return [];
  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const segments = [];
  let idx = 0;
  while (idx < lines.length) {
    const line = lines[idx];
    const match = line.match(/(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/);
    if (!match) {
      idx += 1;
      continue;
    }
    const start = parseSrtTimestamp(match[1]);
    const end = parseSrtTimestamp(match[2]);
    idx += 1;
    const buffer = [];
    while (idx < lines.length && lines[idx] && !lines[idx].match(/\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/)) {
      buffer.push(lines[idx]);
      idx += 1;
    }
    const textBlock = buffer.join(" ").trim();
    if (start !== null && end !== null && textBlock) {
      segments.push({ start, end, text: textBlock });
    }
  }
  return segments;
}

function findTranscriptQuote(segments, seconds, summary) {
  if (!segments.length || typeof seconds !== "number") return summary || "";
  let best = segments.find((seg) => seconds >= seg.start && seconds <= seg.end + 1);
  if (!best) {
    let closest = null;
    let distance = Infinity;
    segments.forEach((seg) => {
      const delta = Math.min(Math.abs(seg.start - seconds), Math.abs(seg.end - seconds));
      if (delta < distance) {
        distance = delta;
        closest = seg;
      }
    });
    if (closest && distance <= 12) best = closest;
  }
  const text = best?.text ? best.text.replace(/\s+/g, " ").trim() : "";
  if (!text) return summary || "";
  if (text.length <= 180) return text;
  const truncated = text.slice(0, 180);
  const sentenceEnd = truncated.lastIndexOf(".");
  if (sentenceEnd > 60) return truncated.slice(0, sentenceEnd + 1);
  return `${truncated}…`;
}

function normalizeMatchText(value) {
  return (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const REGEN_MOVE_MAPPING = [
  { timestamp: "31:37", seconds: 1897, prefix: "People are too focused on local resilience", field: "Ecovillage", alias: "Jeff", player: "Jeff Emmett", team: "Capitalism", score: 4 },
  { timestamp: "39:12", seconds: 2352, prefix: "A structure parallel to or a parasite of", field: "Ecovillage", alias: "gral", player: "Sune", team: "Commonism", score: 3 },
  { timestamp: "45:43", seconds: 2743, prefix: "Fake news, alternative facts and", field: "Renewable Energy", alias: "Yinesy", player: "Yinesy Mota", team: "Capitalism", score: 4 },
  { timestamp: "52:46", seconds: 3166, prefix: "Hackathon: a cross-disciplinary", field: "Renewable Energy", alias: "Max", player: "Max Semenchuk", team: "Commonism", score: 5 },
  { timestamp: "1:02:33", seconds: 3753, prefix: "Having a bullshit job", field: "Platform Cooperative", alias: "Jeff", player: "Jeff Emmett", team: "Capitalism", score: 5 },
  { timestamp: "1:08:01", seconds: 4081, prefix: "Communities spontaneously", field: "Platform Cooperative", alias: "gral", player: "Sune", team: "Commonism", score: 5 },
  { timestamp: "1:14:14", seconds: 4454, prefix: "Technological solutionism", field: "Carbon Credits", alias: "Yinesy", player: "Yinesy Mota", team: "Capitalism", score: 5 },
  { timestamp: "1:18:44", seconds: 4724, prefix: "You team up with Extinction Rebellion", field: "Carbon Credits", alias: null, player: null, team: null, score: 6 },
  { timestamp: "1:27:29", seconds: 5249, prefix: "Marginalised local initiatives", field: "Doughnut Economics", alias: "Jeff", player: "Jeff Emmett", team: "Capitalism", score: 5 },
  { timestamp: "1:33:37", seconds: 5617, prefix: "Establish a translocal solidarity", field: "Doughnut Economics", alias: "Luiz", player: "Luiz Fernando", team: "Commonism", score: 5 },
  { timestamp: "1:42:15", seconds: 6135, prefix: "Guerrilla theatre group", field: "Carbon Credits", alias: "gral", player: "Sune", team: "Commonism", score: 4 },
  { timestamp: "1:48:32", seconds: 6512, prefix: "Change-makers have ceased seeking", field: "Co-Ownership", alias: "Jeff", player: "Jeff Emmett", team: "Capitalism", score: 4 },
  { timestamp: "1:53:27", seconds: 6807, prefix: "Game design initiative promoting", field: "Co-Ownership", alias: "gral", player: "Sune", team: "Commonism", score: 4 },
  { timestamp: "1:59:30", seconds: 7170, prefix: "Free and open source technologies", field: "Platform Cooperative", alias: "Jeff", player: "Jeff Emmett", team: "Capitalism", score: 3 }
];

function normalizeRegenPlayerAlias(alias) {
  const key = normalizeMatchText(alias);
  if (!key) return null;
  if (key === "jeff") return "Jeff Emmett";
  if (key === "yinesy") return "Yinesy Mota";
  if (key === "max") return "Max Semenchuk";
  if (key === "luiz") return "Luiz Fernando";
  if (key === "gral" || key === "gralal") return "Sune";
  return null;
}

function normalizeRegenTeamLabel(team) {
  if (!team) return null;
  const trimmed = String(team).trim();
  const normalized = normalizeMatchText(trimmed);
  if (normalized.startsWith("team ")) return trimmed;
  if (normalized === "capitalism") return "Team Capitalism";
  if (normalized === "commonism") return "Team Commonism";
  return trimmed;
}

function findCardByPromptPrefix(prefix, cards) {
  const normalizedPrefix = normalizeMatchText(prefix);
  if (!normalizedPrefix) return null;
  return cards.find((card) => {
    const text = normalizeMatchText(card.text);
    return text.startsWith(normalizedPrefix);
  }) || null;
}

const REGEN_EVENT_URL = "https://www.youtube.com/watch?v=JY7u11yxd7c";

const REGEN_QUOTE_MAP = new Map([
  ["31:37|People are too focused on local resilience", "Keep them busy growing broccoli off-grid, and they won’t be able to oppose our agenda."],
  ["39:12|A structure parallel to or a parasite of", "That broccoli is no normal broccoli — it’s making its way back through the city."],
  ["45:43|Fake news, alternative facts and", "We’re going to repackage liquid natural gas as renewable energy and saturate the airwaves with it."],
  ["52:46|Hackathon: a cross-disciplinary", "We’ll run a pilot, distribute tokens, and support local energy cooperatives from the ground up."],
  ["1:02:33|Having a bullshit job", "They’re so tired and burned out from their jobs that they don’t have time to organise a cooperative."],
  ["1:08:01|Communities spontaneously", "If the job is that bad, go find something to do — go cart tomatoes, find friends, help out."],
  ["1:14:14|Technological solutionism", "Climate change is actually an opportunity — carbon sequestration is the next unicorn industry."],
  ["1:18:44|You team up with Extinction Rebellion", "You know where you can stick those carbon credits."],
  ["1:27:29|Marginalised local initiatives", "Nobody is going to transact in donuts — they’re the worst possible medium of exchange."],
  ["1:33:37|Establish a translocal solidarity", "Local communities are building networks of translocal solidarity that win by the size of the network."],
  ["1:42:15|Guerrilla theatre group", "Okay, we're doing an epic nudist performance."],
  ["1:48:32|Change-makers have ceased seeking", "We can water down co-ownership by saying we already have this in capitalism, we just need tripple bottom line, more growth of the organisation."],
  ["1:53:27|Game design initiative promoting", "Game design lets people explore different organisational models and bring out different skills."],
  ["1:59:30|Free and open source technologies", "All these free and open-source platforms are just burning out the developers behind them."]
]);

function buildRegenDocumentedUseRecords(session, cards) {
  const records = [];
  const sessionSlug = session?.sessionKey || normalizeSessionKey(session?.title || "regen-alliances-edition");
  const sessionTitle = session?.title || "Regen Alliances Edition";
  const context = session?.shortLabel || "Regen Alliances - Online, 14.12.2024";

  REGEN_MOVE_MAPPING.forEach((move, index) => {
    const card = findCardByPromptPrefix(move.prefix, cards) || findCardForMove(move.prefix, cards);
    if (!card) {
      console.warn("No card match for Regen move", move.prefix);
      return;
    }

    const playerDisplay = move.player || normalizeRegenPlayerAlias(move.alias);
    const teamDisplay = normalizeRegenTeamLabel(move.team || findTeamForPlayer(session, playerDisplay));
    const watchUrl = buildTimestampedUrl(REGEN_EVENT_URL, move.seconds);
    const quoteKey = `${move.timestamp}|${move.prefix}`;
    const quote = REGEN_QUOTE_MAP.get(quoteKey) || null;

    records.push({
      session_slug: sessionSlug,
      session_title: sessionTitle,
      card_id: card.id,
      card_match_key: move.prefix,
      timestamp_display: move.timestamp,
      timestamp_seconds: move.seconds,
      watch_url: watchUrl,
      field_label: move.field,
      player_display: playerDisplay || null,
      team_display: teamDisplay || null,
      participant_score: typeof move.score === "number" ? move.score : null,
      quote,
      context,
      move_label: `Move ${index + 1}`,
      dateIso: session?.dateIso || null
    });
  });

  return records;
}

function scoreCardMatch(summary, card) {
  const normalizedSummary = normalizeMatchText(summary);
  if (!normalizedSummary) return 0;
  const title = normalizeMatchText(card.title);
  const text = normalizeMatchText(card.text);
  let score = 0;
  if (title && normalizedSummary.includes(title)) score += 4;
  if (title && title.includes(normalizedSummary)) score += 4;
  if (text && text.includes(normalizedSummary)) score += 3;
  const tokens = normalizedSummary.split(" ").filter((token) => token.length > 4);
  tokens.forEach((token) => {
    if (title.includes(token)) score += 1.5;
    if (text.includes(token)) score += 1;
  });
  return score;
}

function findCardForMove(summary, cards) {
  if (!summary) return null;
  let best = null;
  let bestScore = 0;
  cards.forEach((card) => {
    const score = scoreCardMatch(summary, card);
    if (score > bestScore) {
      bestScore = score;
      best = card;
    }
  });
  if (bestScore < 3) return null;
  return best;
}

function buildSessionContext(entry) {
  const parts = [entry.title, entry.location, entry.date].filter(Boolean);
  if (!parts.length) return "Documented session";
  const [title, ...rest] = parts;
  const suffix = rest.join(", ");
  return suffix ? `${title} - ${suffix}` : title;
}

function findTeamForPlayer(entry, player) {
  if (!player || !Array.isArray(entry.participantTeams)) return null;
  const normalizedPlayer = normalizeMatchText(player);
  for (const team of entry.participantTeams) {
    const players = Array.isArray(team.players) ? team.players : [];
    for (const name of players) {
      const normalizedName = normalizeMatchText(name);
      if (!normalizedName) continue;
      if (normalizedName === normalizedPlayer || normalizedName.includes(normalizedPlayer)) {
        return team.name || null;
      }
    }
  }
  return null;
}

function mergeDocumentedUses(existing = [], incoming = []) {
  const output = Array.isArray(existing) ? [...existing] : [];
  const seen = new Set();
  output.forEach((entry) => {
    const key = `${entry.sessionKey || normalizeSessionKey(entry.context || "")}-${entry.timestampSeconds || entry.watchUrl || ""}-${entry.quote || entry.summary || ""}`;
    seen.add(key);
  });
  incoming.forEach((entry) => {
    const key = `${entry.sessionKey || normalizeSessionKey(entry.context || "")}-${entry.timestampSeconds || entry.watchUrl || ""}-${entry.quote || entry.summary || ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    output.push(entry);
  });
  return output;
}

function sortDocumentedUses(entries = []) {
  return [...entries].sort((a, b) => {
    const aDate = a.dateIso || parseDocumentedSessionContext(a.context || "").dateIso;
    const bDate = b.dateIso || parseDocumentedSessionContext(b.context || "").dateIso;
    const aTime = a.timestampSeconds || 0;
    const bTime = b.timestampSeconds || 0;
    const aStamp = aDate ? new Date(aDate).getTime() : 0;
    const bStamp = bDate ? new Date(bDate).getTime() : 0;
    if (aStamp !== bStamp) return bStamp - aStamp;
    return bTime - aTime;
  });
}

async function applyDocumentedSessionMoves(sessions = []) {
  if (!sessions.length) return;
  const cards = builtInCardManifest.map(normalizeCardMetadata);
  const sessionUses = new Map();
  const regenKey = normalizeSessionKey("Regen Alliances - Online, 14.12.2024");
  const regenContext = "Regen Alliances - Online, 14.12.2024";
  const regenCardsUsed = new Set();
  let regenRecords = [];

  for (const session of sessions) {
    if (session.sessionKey === regenKey) {
      regenRecords = buildRegenDocumentedUseRecords(session, cards);
      regenRecords.forEach((record) => {
        regenCardsUsed.add(record.card_id);
        const entry = {
          context: record.context || regenContext,
          move: record.move_label,
          playedBy: record.player_display,
          team: record.team_display,
          score: record.participant_score,
          watchLabel: `Watch moment - ${formatTimestampLabel(record.timestamp_display)}`,
          watchUrl: record.watch_url,
          quote: record.quote || null,
          summary: record.card_match_key,
          subPlayingField: record.field_label,
          timestamp: record.timestamp_display,
          timestampSeconds: record.timestamp_seconds,
          sessionKey: record.session_slug,
          dateIso: record.dateIso
        };

        const list = sessionUses.get(record.card_id) || [];
        list.push(entry);
        sessionUses.set(record.card_id, list);
      });
      continue;
    }

    const moves = session.documentedPlay?.moves;
    if (!Array.isArray(moves) || !moves.length) continue;
    moves.forEach((move, index) => {
      const summary = move?.summary || "";
      const card = findCardForMove(summary, cards);
      if (!card) {
        console.warn("No card match for move", summary);
        return;
      }

      const timestampSeconds = parseTimestampToSeconds(move.timestamp);
      const normalizedPlayer = normalizeRegenPlayerAlias(move.player) || move.player || null;
      const team = move.team || findTeamForPlayer(session, normalizedPlayer);
      const watchLabel = move.timestamp ? `Watch moment - ${formatTimestampLabel(move.timestamp)}` : "Watch moment";
      const watchUrl = buildTimestampedUrl(session.links?.eventUrl || session.documentedPlay?.eventUrl || session.documented_play?.event_url || "", timestampSeconds);
      const context = buildSessionContext(session);

      const entry = {
        context,
        move: `Move ${index + 1}`,
        playedBy: normalizedPlayer,
        team: team || move.team || null,
        score: typeof move.score === "number" ? move.score : null,
        watchLabel,
        watchUrl: watchUrl || null,
        quote: null,
        summary: summary || null,
        subPlayingField: move.field?.transition_arena || move.field?.buzzword || null,
        timestamp: move.timestamp || null,
        timestampSeconds,
        sessionKey: session.sessionKey || null,
        dateIso: session.dateIso || null
      };

      const list = sessionUses.get(card.id) || [];
      list.push(entry);
      sessionUses.set(card.id, list);
    });
  }

  builtInCardManifest.forEach((card) => {
    const nextUses = sessionUses.get(card.id);
    if (!nextUses || !nextUses.length) return;
    const baseUses = (card.documentedUses || []).filter((use) => use.sessionKey !== regenKey);
    const merged = mergeDocumentedUses(baseUses, nextUses);
    card.documentedUses = sortDocumentedUses(merged);
  });
  rebuildCardsMap();

  const sessionKeys = new Set(sessions.map((session) => session.sessionKey).filter(Boolean));
  if (sessionKeys.size) {
    state.historicalEditions = (state.historicalEditions || []).map((entry) => {
      if (!entry?.sessionKey || !sessionKeys.has(entry.sessionKey)) return entry;
      const summary = getDocumentedUseSummary(entry.sessionKey);
      if (entry.sessionKey === regenKey) {
        return {
          ...entry,
          cardsUsed: regenCardsUsed.size ? Array.from(regenCardsUsed) : summary.cardsUsed,
          documentedUseCount: REGEN_MOVE_MAPPING.length,
          players: entry.players,
          teams: entry.teams
        };
      }
      return {
        ...entry,
        cardsUsed: summary.cardsUsed,
        documentedUseCount: summary.documentedUseCount,
        players: summary.players,
        teams: summary.teams
      };
    });
    saveHistoricalEditions(state.historicalEditions);
    renderEditionGallery();
  }
}

function loadBoards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.boards);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn("Unable to read boards", error);
    return [];
  }
}

function saveBoards(boards = state.boards) {
  localStorage.setItem(STORAGE_KEYS.boards, JSON.stringify(boards));
}

function loadEditions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.editions);
    const parsed = raw ? JSON.parse(raw) : [];
    let changed = false;
    const normalized = parsed.map((edition) => {
      const updated = normalizeEditionRecord(edition);
      if (updated.sharingStatus !== edition?.sharingStatus || updated.visibility !== edition?.visibility) {
        changed = true;
      }
      return updated;
    });
    if (changed) saveEditions(normalized);
    return normalized;
  } catch (error) {
    console.warn("Unable to read editions", error);
    return [];
  }
}

function saveEditions(editions = state.editions) {
  localStorage.setItem(STORAGE_KEYS.editions, JSON.stringify(editions));
}

function normalizeSourceReferences(card) {
  const fromArray = Array.isArray(card.sourceReferences) ? card.sourceReferences : [];
  const normalizedFromArray = fromArray
    .map((entry) => {
      if (!entry) return null;
      const title = (entry.title || entry.label || "").trim();
      if (!title) return null;
      const url = entry.url || entry.href || null;
      return { title, url: url || null };
    })
    .filter(Boolean);

  if (normalizedFromArray.length) return normalizedFromArray;

  const legacy = card.sourceReference ?? card.source;
  const legacyTitle = typeof legacy === "string" ? legacy.trim() : null;
  return legacyTitle ? [{ title: legacyTitle, url: null }] : [];
}

function normalizeArtworkAuthor(card) {
  const candidate = card.artworkAuthor || card.artworkCredit || card.artwork;
  if (card.isUserCreated) return candidate || null;
  return candidate || "AI placeholder (vintage Midjourney)";
}

function normalizeCardMetadata(card) {
  const normalizedType = normalizeType(card.type);
  const normalizedSources = normalizeSourceReferences(card);
  const normalizedArtwork = normalizeArtworkAuthor(card);
  const normalizedSourceReference = card.sourceReference ?? card.source ?? null;
  const normalizedVisibility = normalizeCardVisibility(card);
  return {
    ...card,
    type: normalizedType,
    visibility: normalizedVisibility,
    sourceReferences: normalizedSources,
    sourceReference: normalizedSourceReference,
    artworkAuthor: normalizedArtwork
  };
}

function getAllCards() {
  return [...builtInCardManifest, ...state.userCards].map(normalizeCardMetadata);
}

function getPublicCards() {
  return getAllCards().filter((card) => card.visibility === "commons");
}

function rebuildCardsMap() {
  cardsById = new Map(getAllCards().map((card) => [card.id, card]));
}

function getCardImage(card) {
  const fallback = card.templatePath || TEMPLATE_PATHS[card.type];
  return card.generatedImage || card.imagePath || fallback;
}

function loadTemplateImage(type) {
  const key = type || "challenge";
  if (templateCache.has(key)) return templateCache.get(key);
  const img = new Image();
  img.src = TEMPLATE_PATHS[key] || TEMPLATE_PATHS.challenge;
  const promise = new Promise((resolve, reject) => {
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
  });
  templateCache.set(key, promise);
  return promise;
}

function getBoardTemplate(size = 4) {
  return BOARD_TEMPLATE_PATHS[size] || BOARD_TEMPLATE_PATHS[4];
}

function normalizeType(type) {
  const value = (type || "").toLowerCase().trim();
  if (value === "interventions") return "intervention";
  if (value === "challenges") return "challenge";
  if (value === "wildcards") return "wildcard";
  return value || "challenge";
}

function formatTypeLabel(type) {
  const normalized = normalizeType(type);
  return TYPE_LABELS[normalized] || normalized.toUpperCase();
}

function normalizeTag(tag) {
  return (tag || "").toLowerCase().trim();
}

function getGalleryTags(cards) {
  const tagSet = new Set();
  cards.forEach((card) => {
    (card.tags || []).forEach((tag) => {
      const clean = tag?.trim();
      if (clean) tagSet.add(clean);
    });
  });
  return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
}

function countTagMatches(card, activeTags) {
  if (!activeTags?.length) return 0;
  const normalizedTags = activeTags.map(normalizeTag).filter(Boolean);
  if (!normalizedTags.length) return 0;
  const cardTags = (card.tags || []).map(normalizeTag);
  return normalizedTags.reduce((count, tag) => (cardTags.includes(tag) ? count + 1 : count), 0);
}

function filterCardsByTags(cards, activeTags) {
  const normalizedActive = activeTags.map(normalizeTag).filter(Boolean);
  const hasSelection = normalizedActive.length > 0;

  const scored = cards.map((card, idx) => {
    const matchCount = hasSelection ? countTagMatches(card, normalizedActive) : 0;
    return { card, matchCount, idx };
  });

  const filtered = hasSelection ? scored.filter((item) => item.matchCount > 0) : scored;

  filtered.sort((a, b) => {
    if (hasSelection && b.matchCount !== a.matchCount) return b.matchCount - a.matchCount;
    return a.idx - b.idx;
  });

  return filtered.map((item) => item.card);
}

function toggleGalleryTag(galleryType, tag) {
  const normalized = normalizeTag(tag);
  if (!normalized) return;
  const active = state.galleryFilters[galleryType] || [];
  const exists = active.includes(normalized);
  state.galleryFilters[galleryType] = exists ? active.filter((t) => t !== normalized) : [...active, normalized];
  renderGallery(galleryType);
}

function clearGalleryTags(galleryType) {
  state.galleryFilters[galleryType] = [];
  renderGallery(galleryType);
}

function renderTagFilterBar(galleryType, tags) {
  const container = document.getElementById(`${galleryType}-tag-filter`);
  if (!container) return;
  const activeTags = state.galleryFilters[galleryType] || [];
  const hasSelection = activeTags.length > 0;
  container.innerHTML = "";

  const makeChip = (tag, label, handler, isActive) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip tag-chip";
    if (isActive) btn.classList.add("is-active");
    btn.textContent = label;
    btn.addEventListener("click", handler);
    return btn;
  };

  container.appendChild(makeChip("all", "All", () => clearGalleryTags(galleryType), !hasSelection));

  tags.forEach((tag) => {
    const normalized = normalizeTag(tag);
    const isActive = activeTags.includes(normalized);
    container.appendChild(makeChip(tag, tag, () => toggleGalleryTag(galleryType, tag), isActive));
  });
}

function getGalleryTagCounts(cards) {
  const counts = new Map();
  cards.forEach((card) => {
    (card.tags || []).forEach((tag) => {
      const clean = tag?.trim();
      if (!clean) return;
      counts.set(clean, (counts.get(clean) || 0) + 1);
    });
  });
  return counts;
}

function renderUnifiedCardGalleryTagFilter(cards) {
  const container = document.getElementById("card-gallery-tag-filter");
  if (!container) return;

  const tagCounts = getGalleryTagCounts(cards);
  const tags = Array.from(tagCounts.keys()).sort((a, b) => a.localeCompare(b));
  const normalizedTagSet = new Map(tags.map((tag) => [normalizeTag(tag), tag]));
  const activeTags = Array.from(new Set((state.cardGalleryTags || []).map(normalizeTag))).filter(Boolean);
  const hasSelection = activeTags.length > 0;
  const isExpanded = Boolean(state.cardGalleryTagPanelOpen);

  container.innerHTML = "";
  container.classList.toggle("is-expanded", isExpanded);

  const makeChip = (label, handler, isActive, extraClass = "") => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `chip tag-chip ${extraClass}`.trim();
    if (isActive) btn.classList.add("is-active");
    btn.textContent = label;
    btn.addEventListener("click", handler);
    return btn;
  };

  const toggleTag = (tag) => {
    const normalized = normalizeTag(tag);
    if (!normalized) return;
    const next = new Set(activeTags);
    if (next.has(normalized)) {
      next.delete(normalized);
    } else {
      next.add(normalized);
    }
    state.cardGalleryTags = Array.from(next);
    renderCardGallery();
  };

  const shell = document.createElement("div");
  shell.className = "tag-filter-shell";
  container.appendChild(shell);

  const compact = document.createElement("div");
  compact.className = "tag-filter-compact";
  shell.appendChild(compact);

  const controls = document.createElement("div");
  controls.className = "tag-filter-controls";
  compact.appendChild(controls);

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "chip tag-filter-toggle";
  toggleBtn.textContent = isExpanded ? "Hide tags" : "Browse tags";
  toggleBtn.setAttribute("aria-expanded", String(isExpanded));
  toggleBtn.addEventListener("click", () => {
    state.cardGalleryTagPanelOpen = !state.cardGalleryTagPanelOpen;
    renderUnifiedCardGalleryTagFilter(cards);
  });
  controls.appendChild(toggleBtn);

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "chip tag-chip-clear";
  clearBtn.textContent = "Clear tags";
  clearBtn.disabled = !hasSelection;
  clearBtn.addEventListener("click", () => {
    state.cardGalleryTags = [];
    renderCardGallery();
  });
  controls.appendChild(clearBtn);

  const activeWrap = document.createElement("div");
  activeWrap.className = "tag-filter-active";
  compact.appendChild(activeWrap);

  if (hasSelection) {
    activeTags.forEach((tag) => {
      const label = normalizedTagSet.get(tag) || tag;
      activeWrap.appendChild(
        makeChip(label, () => toggleTag(label), true)
      );
    });
  } else {
    const empty = document.createElement("span");
    empty.className = "muted tag-filter-empty";
    empty.textContent = "No tag filters active";
    activeWrap.appendChild(empty);
  }

  const expanded = document.createElement("div");
  expanded.className = "tag-filter-expanded";
  expanded.hidden = !isExpanded;
  expanded.setAttribute("aria-hidden", String(!isExpanded));
  shell.appendChild(expanded);

  const list = document.createElement("div");
  list.className = "tag-filter-list";
  expanded.appendChild(list);

  tags.forEach((tag) => {
    const count = tagCounts.get(tag) || 0;
    list.appendChild(
      makeChip(`${tag} (${count})`, () => toggleTag(tag), activeTags.includes(normalizeTag(tag)))
    );
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  if (!text) return y;
  const words = text.split(/\s+/);
  let line = "";
  let cursorY = y;
  words.forEach((word, idx) => {
    const testLine = line ? `${line} ${word}` : word;
    const { width } = ctx.measureText(testLine);
    if (width > maxWidth && line) {
      ctx.fillText(line, x, cursorY);
      line = word;
      cursorY += lineHeight;
    } else {
      line = testLine;
    }
    if (idx === words.length - 1) {
      ctx.fillText(line, x, cursorY);
      cursorY += lineHeight;
    }
  });
  return cursorY;
}

function normalizeCardText(value, fallback = "") {
  const normalized = (value || "").replace(/\s+/g, " ").trim();
  return normalized || fallback;
}

function breakTextIntoLines(ctx, text, maxWidth) {
  const normalized = normalizeCardText(text);
  if (!normalized) return [];

  const words = normalized.split(" ");
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      line = testLine;
      return;
    }

    if (line) {
      lines.push(line);
      line = word;
      if (ctx.measureText(line).width <= maxWidth) return;
    }

    const brokenWord = truncateTextToWidth(ctx, word, maxWidth, "");
    lines.push(brokenWord || word.slice(0, 1));
    line = "";
  });

  if (line) lines.push(line);
  return lines;
}

function truncateTextToWidth(ctx, text, maxWidth, suffix = "...") {
  const normalized = normalizeCardText(text);
  if (!normalized) return "";
  if (ctx.measureText(normalized).width <= maxWidth) return normalized;

  let truncated = normalized;
  while (truncated.length > 1 && ctx.measureText(`${truncated}${suffix}`).width > maxWidth) {
    truncated = truncated.slice(0, -1).trimEnd();
  }
  return truncated ? `${truncated}${suffix}` : suffix.trim();
}

function setFontSize(font, size) {
  return font.replace(/\d+(?:\.\d+)?px/, `${size}px`);
}

function clampLines(ctx, lines, maxWidth, maxLines) {
  if (lines.length <= maxLines) return lines;
  const visibleLines = lines.slice(0, maxLines);
  visibleLines[maxLines - 1] = truncateTextToWidth(ctx, visibleLines[maxLines - 1], maxWidth, "...");
  return visibleLines;
}

function resolvePromptLayout(layout, text) {
  const normalized = normalizeCardText(text, "Prompt text appears here as you type.");
  const longThreshold = 340;
  const mediumThreshold = 220;
  const fontSize = normalized.length > longThreshold
    ? Math.max(layout.minFontSize || 32, 32)
    : normalized.length > mediumThreshold
      ? 35
      : normalized.length > 120
        ? 37
        : 38;
  const lineHeight = normalized.length > longThreshold
    ? layout.minLineHeight || layout.lineHeight
    : normalized.length > mediumThreshold
      ? Math.max(layout.minLineHeight || layout.lineHeight, layout.lineHeight - 5)
      : normalized.length > 120
        ? layout.lineHeight - 2
        : layout.lineHeight;
  const maxLinesByHeight = Math.max(1, Math.floor((layout.maxHeight || lineHeight) / lineHeight));
  const maxLines = Math.min(layout.maxLines || maxLinesByHeight, maxLinesByHeight);
  return { text: normalized, font: setFontSize(layout.font, fontSize), lineHeight, maxLines };
}

function drawClampedTextBlock(ctx, text, layout) {
  const promptLayout = resolvePromptLayout(layout, text);
  ctx.font = promptLayout.font;
  const lines = breakTextIntoLines(ctx, promptLayout.text, layout.maxWidth);
  const visibleLines = clampLines(ctx, lines, layout.maxWidth, promptLayout.maxLines);
  const blockHeight = visibleLines.length * promptLayout.lineHeight;
  const startY = Math.max(layout.topY || layout.y, layout.y - Math.max(0, blockHeight - promptLayout.lineHeight));

  visibleLines.forEach((line, index) => {
    ctx.fillText(line, layout.x, startY + (index * promptLayout.lineHeight));
  });
}

function slugifyName(value, prefix = "custom") {
  const base = (value || "").toLowerCase().trim();
  const slug = base
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${prefix}-${slug || Date.now()}`;
}

// Deck helpers
function createEmptyDeck(type = state.deckBuilderType || "challenge") {
  const now = new Date().toISOString();
  return {
    id: `deck-${type}-${Date.now()}`,
    name: `Untitled ${type.charAt(0).toUpperCase() + type.slice(1)} Deck`,
    type,
    boardSize: 4,
    cardIds: [],
    createdAt: now,
    updatedAt: now
  };
}

function createEmptyBoard(size = 4) {
  const now = new Date().toISOString();
  const wedges = Array.from({ length: size }, () => ({
    buzzwordId: "",
    buzzwordName: "",
    buzzwordImagePath: "",
    arena1Id: "",
    arena1Name: "",
    arena1ImagePath: "",
    arena2Id: "",
    arena2Name: "",
    arena2ImagePath: ""
  }));
  return {
    id: `board-${size}-${Date.now()}`,
    name: "Untitled Board",
    size,
    wedges,
    createdAt: now,
    updatedAt: now
  };
}

function createEmptyEdition() {
  const now = new Date().toISOString();
  return {
    id: `edition-${Date.now()}`,
    name: "",
    description: "",
    boardId: "",
    challengeDeckId: "",
    interventionDeckId: "",
    wildcardDeckId: "",
    teamAName: "",
    teamBName: "",
    sharingStatus: "private",
    visibility: "private",
    createdAt: now,
    updatedAt: now
  };
}

function getBoardMinimum(boardSize) {
  return BOARD_MINIMUMS[boardSize] || 0;
}

function getDeckMinimum(type, boardSize) {
  const size = Number(boardSize) || 0;
  const normalized = normalizeType(type);
  if (normalized === "wildcard") return size * 2;
  return getBoardMinimum(size);
}

function getBuiltInBuzzwords() {
  return builtInBuzzwords;
}

function getCustomBuzzwords() {
  return state.customBuzzwords || [];
}

function getAllBuzzwords() {
  return [...getBuiltInBuzzwords(), ...getCustomBuzzwords()].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
}

function getBuiltInArenas() {
  return builtInArenas;
}

function getCustomArenas() {
  return state.customArenas || [];
}

function getAllArenas() {
  return [...getBuiltInArenas(), ...getCustomArenas()].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
}

function getCommonsVisibleEntries(list = []) {
  return (list || []).filter((item) => (item?.visibility || "private") === "commons");
}

function getDiscursiveBuzzwords() {
  return [...getBuiltInBuzzwords(), ...getCommonsVisibleEntries(getCustomBuzzwords())].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
}

function getDiscursiveArenas() {
  return [...getBuiltInArenas(), ...getCommonsVisibleEntries(getCustomArenas())].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
}

function getAccessibleBuzzwords() {
  return [...getBuiltInBuzzwords(), ...getCustomBuzzwords()].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
}

function getAccessibleArenas() {
  return [...getBuiltInArenas(), ...getCustomArenas()].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
}

function findCustomEntryByName(name, list = []) {
  const target = (name || "").trim().toLowerCase();
  return (list || []).find((item) => (item?.name || "").trim().toLowerCase() === target);
}

function findEntryByName(name, list) {
  const target = (name || "").trim().toLowerCase();
  return list.find((item) => (item.name || "").trim().toLowerCase() === target);
}

function ensureCustomBuzzword(name, visibility = "private") {
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  const builtIn = findEntryByName(trimmed, getBuiltInBuzzwords());
  if (builtIn) return builtIn;

  const existingCustom = findCustomEntryByName(trimmed, getCustomBuzzwords());
  if (existingCustom) {
    const shouldPromote = visibility === "commons" && existingCustom.visibility !== "commons";
    if (!shouldPromote) return existingCustom;
    const updated = normalizeCustomDiscursiveEntry({
      ...existingCustom,
      visibility: "commons",
      status: "shared",
      source: existingCustom.source || "board_builder"
    }, "buzzword");
    state.customBuzzwords = getCustomBuzzwords().map((item) => item.id === updated.id ? updated : item);
    saveCustomBuzzwords(state.customBuzzwords);
    return updated;
  }

  const entry = normalizeCustomDiscursiveEntry({
    id: slugifyName(trimmed, "buzzword"),
    name: trimmed,
    imagePath: null,
    visibility,
    source: "board_builder",
    createdBy: "user",
    status: visibility === "commons" ? "shared" : "private",
    associations: []
  }, "buzzword");
  state.customBuzzwords = [...getCustomBuzzwords(), entry];
  saveCustomBuzzwords(state.customBuzzwords);
  return entry;
}

function ensureCustomArena(name, visibility = "private") {
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  const builtIn = findEntryByName(trimmed, getBuiltInArenas());
  if (builtIn) return builtIn;

  const existingCustom = findCustomEntryByName(trimmed, getCustomArenas());
  if (existingCustom) {
    const shouldPromote = visibility === "commons" && existingCustom.visibility !== "commons";
    if (!shouldPromote) return existingCustom;
    const updated = normalizeCustomDiscursiveEntry({
      ...existingCustom,
      visibility: "commons",
      status: "shared",
      source: existingCustom.source || "board_builder"
    }, "arena");
    state.customArenas = getCustomArenas().map((item) => item.id === updated.id ? updated : item);
    saveCustomArenas(state.customArenas);
    return updated;
  }

  const entry = normalizeCustomDiscursiveEntry({
    id: slugifyName(trimmed, "arena"),
    name: trimmed,
    imagePath: null,
    visibility,
    source: "board_builder",
    createdBy: "user",
    status: visibility === "commons" ? "shared" : "private",
    associations: []
  }, "arena");
  state.customArenas = [...getCustomArenas(), entry];
  saveCustomArenas(state.customArenas);
  return entry;
}

function setBoardBuilderStatus(message, type = "success") {
  const statusEl = document.getElementById("board-status");
  if (!statusEl) return;
  statusEl.className = type === "error" ? "form-error" : "form-success";
  statusEl.textContent = message;
}

function getVocabularySourceType(entry) {
  if (!entry?.isCustom) return "system";
  return entry.visibility === "commons" ? "commons" : "private";
}

function getVocabularyDisplaySource(entry) {
  const sourceType = getVocabularySourceType(entry);
  if (sourceType === "commons") return "Shared in Game Commons";
  if (sourceType === "private") return "Private addition";
  return "System vocabulary";
}

function createSavedVocabularyRecord(entry, type) {
  return normalizeSavedVocabularyEntry({
    id: entry.id,
    type,
    name: entry.name,
    sourceType: getVocabularySourceType(entry),
    createdBy: entry.createdBy ?? null,
    createdAt: entry.createdAt || null,
    visibility: entry.visibility || null,
    source: entry.source || null,
    status: entry.status || null,
    savedAt: new Date().toISOString()
  });
}

function isVocabularySaved(type, id) {
  return state.savedVocabulary.some((entry) => entry.type === type && entry.id === id);
}

function toggleSavedVocabulary(entry, type) {
  const keyMatch = (item) => item.type === type && item.id === entry.id;
  if (isVocabularySaved(type, entry.id)) {
    state.savedVocabulary = state.savedVocabulary.filter((item) => !keyMatch(item));
  } else {
    state.savedVocabulary = [createSavedVocabularyRecord(entry, type), ...state.savedVocabulary.filter((item) => !keyMatch(item))];
  }
  saveSavedVocabulary(state.savedVocabulary);
  renderPrivate();
  renderDiscursiveBattleground();
  renderCustomQuickLists();
}

function createVocabularySaveButton(entry, type, className = "") {
  const isSaved = isVocabularySaved(type, entry.id);
  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = `card-save-btn${className ? ` ${className}` : ""}${isSaved ? " is-saved" : ""}`;
  saveBtn.setAttribute("aria-label", isSaved ? `Unsave ${type === "buzzword" ? "buzzword" : "transition arena"}` : `Save ${type === "buzzword" ? "buzzword" : "transition arena"}`);
  saveBtn.title = isSaved ? "Saved" : "Save to your gallery";
  saveBtn.innerHTML = bookmarkSVG(isSaved);
  saveBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    saveBtn.classList.add("pop");
    toggleSavedVocabulary(entry, type);
  });
  return saveBtn;
}

function openDiscursiveEntry(type, id) {
  discursiveState.search = "";
  discursiveState.buzzwordFilter = "all";
  discursiveState.arenaFilter = "all";
  if (type === "buzzword") {
    discursiveState.mode = "buzzword";
    discursiveState.selectedBuzzwordId = id;
    discursiveState.selectedArenaId = null;
    discursiveState.expandedBuzzwords.add(id);
  } else {
    discursiveState.mode = "arena";
    discursiveState.selectedArenaId = id;
    discursiveState.selectedBuzzwordId = null;
  }
  dbModeToggles.forEach((item) => item.classList.toggle("is-active", item.dataset.dbMode === discursiveState.mode));
  setActiveSection("discursive-battleground");
  renderDiscursiveBattleground();
}

function setActiveDeck(deck) {
  const next = deck ? { ...deck } : createEmptyDeck();
  next.type = next.type || state.deckBuilderType || "challenge";
  next.cardIds = Array.isArray(next.cardIds) ? next.cardIds : [];
  next.boardSize = Number(next.boardSize) || 4;
  state.deckBuilderType = next.type;
  state.activeDeck = next;
  renderDeckEditor();
  renderDeckBrowser();
}

function setDeckBuilderType(type) {
  if (state.deckBuilderType === type) return;
  state.deckBuilderType = type;
  const existing = state.decks.find((d) => d.type === type);
  setActiveDeck(existing || createEmptyDeck(type));
  renderDeckLibrary();
}

function syncBoardSize(board, size) {
  const nextSize = Number(size) || 4;
  if (!board || board.size === nextSize) return board;
  const wedges = Array.from({ length: nextSize }, (_, idx) => board.wedges[idx] || {
    buzzwordId: "",
    buzzwordName: "",
    buzzwordImagePath: "",
    arena1Id: "",
    arena1Name: "",
    arena1ImagePath: "",
    arena2Id: "",
    arena2Name: "",
    arena2ImagePath: ""
  });
  return { ...board, wedges, size: nextSize };
}

function setActiveBoard(board) {
  const base = board ? syncBoardSize(board, board.size) : createEmptyBoard();
  state.activeBoard = base;
  state.activeWedgeIndex = 0;
  state.activeWedgeSlot = "buzzword";
  renderBoardBuilder();
}

function setBoardSize(size) {
  if (!state.activeBoard) return;
  state.activeBoard = syncBoardSize(state.activeBoard, size);
  state.activeBoard.updatedAt = new Date().toISOString();
  state.activeWedgeIndex = Math.min(state.activeWedgeIndex, state.activeBoard.wedges.length - 1);
  renderBoardBuilder();
}

function applyEntryToWedge(wedgeIndex, slot, entry) {
  if (!state.activeBoard || !entry) return;
  const wedges = state.activeBoard.wedges.map((w, idx) => {
    if (idx !== wedgeIndex) return w;
    const next = { ...w };
    if (slot === "buzzword") {
      next.buzzwordId = entry.id;
      next.buzzwordName = entry.name;
      next.buzzwordImagePath = entry.imagePath || "";
    } else if (slot === "arena1") {
      next.arena1Id = entry.id;
      next.arena1Name = entry.name;
      next.arena1ImagePath = entry.imagePath || "";
    } else if (slot === "arena2") {
      next.arena2Id = entry.id;
      next.arena2Name = entry.name;
      next.arena2ImagePath = entry.imagePath || "";
    }
    return next;
  });
  state.activeBoard = { ...state.activeBoard, wedges, updatedAt: new Date().toISOString() };
  renderBoardBuilder();
}

function handleWedgeInput(wedgeIndex, slot, value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return;
  const isBuzzword = slot === "buzzword";
  const entry = isBuzzword ? ensureCustomBuzzword(trimmed) : ensureCustomArena(trimmed);
  applyEntryToWedge(wedgeIndex, slot, entry);
}

function setActiveWedge(index) {
  state.activeWedgeIndex = index;
  renderBoardBuilder();
}

function addCardToActiveDeck(cardId) {
  const deck = state.activeDeck;
  const card = cardsById.get(cardId);
  if (!deck || !card) return;
  if (card.type !== deck.type) {
    const status = document.getElementById("deck-valid-status");
    if (status) status.textContent = "Card type does not match selected deck type.";
    return;
  }
  if (!deck.cardIds.includes(cardId)) {
    deck.cardIds = [...deck.cardIds, cardId];
    deck.updatedAt = new Date().toISOString();
    renderDeckEditor();
    renderDeckBrowser();
  }
}

function removeCardFromActiveDeck(cardId) {
  const deck = state.activeDeck;
  if (!deck) return;
  deck.cardIds = deck.cardIds.filter((id) => id !== cardId);
  deck.updatedAt = new Date().toISOString();
  renderDeckEditor();
  renderDeckBrowser();
}

function validateActiveDeck() {
  if (!state.activeDeck) return { valid: false, required: 0, selected: 0, missing: 0 };
  const selected = state.activeDeck.cardIds.length;
  const required = getDeckMinimum(state.activeDeck.type, state.activeDeck.boardSize);
  const missing = Math.max(0, required - selected);
  return { valid: missing === 0, required, selected, missing };
}

function validateBoard(board) {
  if (!board) return { valid: false, reason: "Missing board" };
  const nameOk = (board.name || "").trim().length > 0;
  const wedgesOk = Array.isArray(board.wedges) && board.wedges.length === Number(board.size || 0) && board.wedges.every((w) => w.buzzwordName && w.arena1Name && w.arena2Name);
  return { valid: nameOk && wedgesOk, reason: nameOk ? "Fill all wedge slots" : "Name required" };
}

function saveActiveDeck() {
  if (!state.activeDeck) return;
  const validation = validateActiveDeck();
  const status = document.getElementById("deck-status");
  const nameInput = document.getElementById("deck-name");
  const boardSizeSelect = document.getElementById("deck-board-size");

  const deck = {
    ...state.activeDeck,
    name: (nameInput?.value || "Untitled Deck").trim() || "Untitled Deck",
    boardSize: Number(boardSizeSelect?.value) || state.activeDeck.boardSize,
    type: state.deckBuilderType,
    updatedAt: new Date().toISOString()
  };

  if (!validation.valid) {
    if (status) status.textContent = "Add more cards to meet the minimum.";
    renderDeckEditor();
    return;
  }

  const existingIndex = state.decks.findIndex((d) => d.id === deck.id);
  if (existingIndex >= 0) {
    const preserved = state.decks[existingIndex].createdAt;
    state.decks[existingIndex] = { ...deck, createdAt: preserved };
  } else {
    state.decks = [...state.decks, deck];
  }
  saveDecks(state.decks);
  setActiveDeck(deck);
  renderDeckLibrary();
  renderEditionBuilder();
  if (status) status.textContent = "Deck saved.";
}

function deleteDeck(deckId) {
  state.decks = state.decks.filter((d) => d.id !== deckId);
  saveDecks(state.decks);
  renderDeckLibrary();
  renderEditionBuilder();
  if (state.activeDeck && state.activeDeck.id === deckId) {
    const fallback = state.decks.find((d) => d.type === state.deckBuilderType);
    setActiveDeck(fallback || createEmptyDeck(state.deckBuilderType));
  }
}

function loadDeckIntoEditor(deckId) {
  const deck = state.decks.find((d) => d.id === deckId);
  if (deck) {
    setActiveDeck(deck);
    const status = document.getElementById("deck-status");
    if (status) status.textContent = "Loaded deck.";
  }
}

function renderDeckSelectedList() {
  const listEl = document.getElementById("deck-selected-list");
  if (!listEl || !state.activeDeck) return;
  listEl.innerHTML = "";
  const ids = state.activeDeck.cardIds || [];
  ids.forEach((id) => {
    const card = cardsById.get(id);
    if (!card) return;
    const li = document.createElement("li");
    li.className = "deck-card-item";

    const label = document.createElement("div");
    label.className = "label";
    const badge = document.createElement("span");
    badge.className = `badge ${card.type}`;
    badge.textContent = card.type;
    const title = document.createElement("span");
    title.textContent = card.title || card.id;
    label.appendChild(badge);
    label.appendChild(title);

    const removeBtn = document.createElement("button");
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeCardFromActiveDeck(id));

    li.appendChild(label);
    li.appendChild(removeBtn);
    listEl.appendChild(li);
  });
}

function renderDeckEditor() {
  const nameInput = document.getElementById("deck-name");
  const boardSizeSelect = document.getElementById("deck-board-size");
  const selectedEl = document.getElementById("deck-count-selected");
  const requiredEl = document.getElementById("deck-count-required");
  const validStatus = document.getElementById("deck-valid-status");
  const saveBtn = document.getElementById("deck-save");
  const browserTitle = document.getElementById("deck-browser-title");

  document.querySelectorAll(".deck-type-button").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.decktype === state.deckBuilderType);
  });

  if (!state.activeDeck) return;

  if (nameInput && document.activeElement !== nameInput) {
    nameInput.value = state.activeDeck.name || "";
  }

  if (boardSizeSelect) {
    boardSizeSelect.value = String(state.activeDeck.boardSize || 4);
  }

  const validation = validateActiveDeck();
  if (selectedEl) selectedEl.textContent = `Selected: ${validation.selected}`;
  if (requiredEl) requiredEl.textContent = `Minimum: ${validation.required}`;
  if (validStatus) {
    validStatus.textContent = validation.valid ? "" : `Add ${validation.missing} more to save.`;
    validStatus.className = validation.valid ? "form-success" : "form-error";
  }
  if (saveBtn) saveBtn.disabled = !validation.valid;
  if (browserTitle) browserTitle.textContent = `${state.deckBuilderType.charAt(0).toUpperCase() + state.deckBuilderType.slice(1)} cards`;

  renderDeckSelectedList();
}

function renderDeckLibrary() {
  const container = document.getElementById("deck-library-list");
  if (!container) return;
  container.innerHTML = "";
  if (!state.decks.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No decks saved yet.";
    container.appendChild(empty);
    return;
  }

  state.decks.forEach((deck) => {
    const validation = {
      required: getDeckMinimum(deck.type, deck.boardSize),
      selected: (deck.cardIds || []).length
    };
    const missing = Math.max(0, validation.required - validation.selected);
    const isValid = missing === 0;

    const item = document.createElement("div");
    item.className = "deck-library-item";

    const info = document.createElement("div");
    const name = document.createElement("p");
    name.textContent = deck.name || "Untitled Deck";
    const meta = document.createElement("div");
    meta.className = "deck-library-meta";
    meta.textContent = `${deck.type} · Board ${deck.boardSize} · ${validation.selected} cards`;
    const validity = document.createElement("span");
    validity.className = isValid ? "tag success" : "tag warning";
    validity.textContent = isValid ? "Ready" : `Needs ${missing} more`;
    info.appendChild(name);
    info.appendChild(meta);
    info.appendChild(validity);

    const actions = document.createElement("div");
    actions.className = "deck-library-actions";
    const loadBtn = document.createElement("button");
    loadBtn.textContent = "Load";
    loadBtn.addEventListener("click", () => loadDeckIntoEditor(deck.id));
    const exportBtn = document.createElement("button");
    exportBtn.textContent = "Export";
    exportBtn.addEventListener("click", async () => {
      exportBtn.disabled = true;
      exportBtn.textContent = "Exporting...";
      try {
        await exportDeckToPdf(deck);
      } finally {
        exportBtn.disabled = false;
        exportBtn.textContent = "Export";
      }
    });
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteDeck(deck.id));
    actions.appendChild(loadBtn);
    actions.appendChild(exportBtn);
    actions.appendChild(delBtn);

    item.appendChild(info);
    item.appendChild(actions);
    container.appendChild(item);
  });
}

function createDeckCardForBrowser(card) {
  const cardEl = createCardElement(card);
  const inDeck = state.activeDeck?.cardIds?.includes(card.id);
  if (inDeck) cardEl.classList.add("is-in-deck");

  const addBtn = document.createElement("button");
  addBtn.className = "add-btn";
  addBtn.textContent = inDeck ? "Added" : "Add";
  addBtn.classList.toggle("is-added", Boolean(inDeck));
  addBtn.disabled = Boolean(inDeck);
  addBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    addCardToActiveDeck(card.id);
  });
  cardEl.appendChild(addBtn);
  return cardEl;
}

function renderDeckBrowser() {
  const container = document.getElementById("deck-browse-grid");
  if (!container) return;
  container.innerHTML = "";
  const cards = getAllCards()
    .filter((c) => c.type === state.deckBuilderType)
    .sort((a, b) => {
      const aPrivate = isInPrivate(a.id) ? 1 : 0;
      const bPrivate = isInPrivate(b.id) ? 1 : 0;
      if (aPrivate !== bPrivate) return bPrivate - aPrivate;
      return (a.title || "").localeCompare(b.title || "");
    });
  cards.forEach((card) => {
    const el = createDeckCardForBrowser(card);
    container.appendChild(el);
  });
}

function renderDatalists() {
  const buzzwordList = document.getElementById("buzzword-options");
  const arenaList = document.getElementById("arena-options");
  if (buzzwordList) {
    buzzwordList.innerHTML = "";
    getAllBuzzwords().forEach((entry) => {
      const opt = document.createElement("option");
      opt.value = entry.name;
      buzzwordList.appendChild(opt);
    });
  }
  if (arenaList) {
    arenaList.innerHTML = "";
    getAllArenas().forEach((entry) => {
      const opt = document.createElement("option");
      opt.value = entry.name;
      arenaList.appendChild(opt);
    });
  }
}

function formatBuzzwordLabel(name) {
  return name ? name.toUpperCase() : "";
}

function createWedgeContent(wedge) {
  const overlay = document.createElement("div");
  overlay.className = "wedge-overlay";

  const makeSlot = (text, key) => {
    const slot = document.createElement("div");
    slot.className = `wedge-slot slot-${key}`;
    const inner = document.createElement("div");
    inner.className = "wedge-slot-text";
    inner.textContent = text || "";
    slot.appendChild(inner);
    return slot;
  };

  overlay.appendChild(makeSlot(wedge.buzzwordName, "buzzword"));
  overlay.appendChild(makeSlot(wedge.arena1Name, "arena1"));
  overlay.appendChild(makeSlot(wedge.arena2Name, "arena2"));
  return overlay;
}

const WEDGE_SVG_PATH = "../assets/board/Wedge/New%20wedge/wedge-template-black.svg";
const BOARD_2_SVG_PATH = "../assets/board/Wedge/2%20wedge%20board/board-2-template.svg";
const BOARD_3_SVG_PATH = "../assets/board/Wedge/3,%204%20and%206%20wedge%20board/game-commons-board-3/board-3-template.svg";
const BOARD_4_SVG_PATH = "../assets/board/Wedge/3,%204%20and%206%20wedge%20board/game-commons-board-4/board-4-template.svg";
const BOARD_6_SVG_PATH = "../assets/board/Wedge/3,%204%20and%206%20wedge%20board/game-commons-board-6/board-6-template.svg";
let cachedWedgeSvgMarkup = null;
let wedgeSvgLoadPromise = null;
let cachedBoard2SvgMarkup = null;
let board2SvgLoadPromise = null;
let cachedBoard3SvgMarkup = null;
let board3SvgLoadPromise = null;
let cachedBoard4SvgMarkup = null;
let board4SvgLoadPromise = null;
let cachedBoard6SvgMarkup = null;
let board6SvgLoadPromise = null;

function loadWedgeSvgMarkup() {
  if (cachedWedgeSvgMarkup) return Promise.resolve(cachedWedgeSvgMarkup);
  if (wedgeSvgLoadPromise) return wedgeSvgLoadPromise;
  wedgeSvgLoadPromise = fetch(WEDGE_SVG_PATH)
    .then((response) => {
      if (!response.ok) throw new Error("Failed to load wedge SVG");
      return response.text();
    })
    .then((markup) => {
      cachedWedgeSvgMarkup = markup;
      return markup;
    })
    .catch((error) => {
      console.warn("Wedge SVG failed to load", error);
      return null;
    });
  return wedgeSvgLoadPromise;
}

function createInlineWedgeSvg(markup) {
  const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
  const svg = doc.documentElement;
  return document.importNode(svg, true);
}

function loadBoard2SvgMarkup() {
  if (cachedBoard2SvgMarkup) return Promise.resolve(cachedBoard2SvgMarkup);
  if (board2SvgLoadPromise) return board2SvgLoadPromise;
  board2SvgLoadPromise = fetch(BOARD_2_SVG_PATH)
    .then((response) => {
      if (!response.ok) throw new Error("Failed to load board 2 SVG");
      return response.text();
    })
    .then((markup) => {
      cachedBoard2SvgMarkup = markup;
      return markup;
    })
    .catch((error) => {
      console.warn("Board 2 SVG failed to load", error);
      return null;
    });
  return board2SvgLoadPromise;
}

function createInlineBoard2Svg(markup) {
  const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
  const svg = doc.documentElement;
  return document.importNode(svg, true);
}

function loadBoard3SvgMarkup() {
  if (cachedBoard3SvgMarkup) return Promise.resolve(cachedBoard3SvgMarkup);
  if (board3SvgLoadPromise) return board3SvgLoadPromise;
  board3SvgLoadPromise = fetch(BOARD_3_SVG_PATH)
    .then((response) => {
      if (!response.ok) throw new Error("Failed to load board 3 SVG");
      return response.text();
    })
    .then((markup) => {
      cachedBoard3SvgMarkup = markup;
      return markup;
    })
    .catch((error) => {
      console.warn("Board 3 SVG failed to load", error);
      return null;
    });
  return board3SvgLoadPromise;
}

function loadBoard4SvgMarkup() {
  if (cachedBoard4SvgMarkup) return Promise.resolve(cachedBoard4SvgMarkup);
  if (board4SvgLoadPromise) return board4SvgLoadPromise;
  board4SvgLoadPromise = fetch(BOARD_4_SVG_PATH)
    .then((response) => {
      if (!response.ok) throw new Error("Failed to load board 4 SVG");
      return response.text();
    })
    .then((markup) => {
      cachedBoard4SvgMarkup = markup;
      return markup;
    })
    .catch((error) => {
      console.warn("Board 4 SVG failed to load", error);
      return null;
    });
  return board4SvgLoadPromise;
}

function loadBoard6SvgMarkup() {
  if (cachedBoard6SvgMarkup) return Promise.resolve(cachedBoard6SvgMarkup);
  if (board6SvgLoadPromise) return board6SvgLoadPromise;
  board6SvgLoadPromise = fetch(BOARD_6_SVG_PATH)
    .then((response) => {
      if (!response.ok) throw new Error("Failed to load board 6 SVG");
      return response.text();
    })
    .then((markup) => {
      cachedBoard6SvgMarkup = markup;
      return markup;
    })
    .catch((error) => {
      console.warn("Board 6 SVG failed to load", error);
      return null;
    });
  return board6SvgLoadPromise;
}

function createInlineBoardSvg(markup) {
  const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
  const svg = doc.documentElement;
  return document.importNode(svg, true);
}

function fitBoardTextToSlot(svg, textId, slotId, {
  maxFontSize,
  minFontSize = 12,
  horizontalPadding = 24
} = {}) {
  const textEl = svg.querySelector(`#${textId}`);
  const slotEl = svg.querySelector(`#${slotId}`);
  if (!textEl || !slotEl) return;

  const text = textEl.textContent?.trim() || "";
  if (!text) return;

  const slotWidth = (Number(slotEl.getAttribute("width")) || slotEl.getBBox().width) - horizontalPadding * 2;
  const slotHeight = Number(slotEl.getAttribute("height")) || slotEl.getBBox().height;
  const maxHeight = slotHeight * 0.8;
  const initialSize = maxFontSize || Number(textEl.getAttribute("font-size")) || 22;

  let size = initialSize;
  textEl.setAttribute("font-size", String(size));

  for (let i = 0; i < 28; i += 1) {
    const box = textEl.getBBox();
    if ((box.width <= slotWidth && box.height <= maxHeight) || size <= minFontSize) break;
    size -= 1;
    textEl.setAttribute("font-size", String(size));
  }
}

function updateBoard2WedgeText(svg, prefix, wedge) {
  const buzzword = formatBuzzwordLabel(wedge?.buzzwordName || "");
  const arenaLeft = wedge?.arena1Name || "";
  const arenaRight = wedge?.arena2Name || "";

  const buzzwordId = `${prefix}-buzzword-text`;
  const arenaLeftId = `${prefix}-arena-left-text`;
  const arenaRightId = `${prefix}-arena-right-text`;
  const buzzwordSlot = `${prefix}-buzzword-slot`;
  const arenaLeftSlot = `${prefix}-arena-left-slot`;
  const arenaRightSlot = `${prefix}-arena-right-slot`;

  const buzzwordEl = svg.querySelector(`#${buzzwordId}`);
  const arenaLeftEl = svg.querySelector(`#${arenaLeftId}`);
  const arenaRightEl = svg.querySelector(`#${arenaRightId}`);

  if (buzzwordEl) buzzwordEl.textContent = buzzword;
  if (arenaLeftEl) arenaLeftEl.textContent = arenaLeft;
  if (arenaRightEl) arenaRightEl.textContent = arenaRight;

  fitBoardTextToSlot(svg, buzzwordId, buzzwordSlot, {
    maxFontSize: 24,
    minFontSize: 13,
    horizontalPadding: 28
  });
  fitBoardTextToSlot(svg, arenaLeftId, arenaLeftSlot, {
    maxFontSize: 22,
    minFontSize: 13,
    horizontalPadding: 24
  });
  fitBoardTextToSlot(svg, arenaRightId, arenaRightSlot, {
    maxFontSize: 22,
    minFontSize: 13,
    horizontalPadding: 24
  });
}

function renderBoard2AssembledPreview(container, wedges) {
  const existing = container.querySelector("svg#board-2-root");
  if (existing) {
    updateBoard2WedgeText(existing, "wedge-0", wedges?.[0]);
    updateBoard2WedgeText(existing, "wedge-1", wedges?.[1]);
    return;
  }

  loadBoard2SvgMarkup().then((markup) => {
    if (!markup) return;
    const svg = createInlineBoard2Svg(markup);
    svg.classList.add("board-assembled-svg");
    updateBoard2WedgeText(svg, "wedge-0", wedges?.[0]);
    updateBoard2WedgeText(svg, "wedge-1", wedges?.[1]);
    container.innerHTML = "";
    container.appendChild(svg);
  });
}

function updateBoardNWedgeText(svg, prefix, wedge, options) {
  const buzzword = formatBuzzwordLabel(wedge?.buzzwordName || "");
  const arenaLeft = wedge?.arena1Name || "";
  const arenaRight = wedge?.arena2Name || "";

  const buzzwordId = `${prefix}-buzzword-text`;
  const arenaLeftId = `${prefix}-arena-left-text`;
  const arenaRightId = `${prefix}-arena-right-text`;
  const buzzwordSlot = `${prefix}-buzzword-slot`;
  const arenaLeftSlot = `${prefix}-arena-left-slot`;
  const arenaRightSlot = `${prefix}-arena-right-slot`;

  const buzzwordEl = svg.querySelector(`#${buzzwordId}`);
  const arenaLeftEl = svg.querySelector(`#${arenaLeftId}`);
  const arenaRightEl = svg.querySelector(`#${arenaRightId}`);

  if (buzzwordEl) buzzwordEl.textContent = buzzword;
  if (arenaLeftEl) arenaLeftEl.textContent = arenaLeft;
  if (arenaRightEl) arenaRightEl.textContent = arenaRight;

  fitBoardTextToSlot(svg, buzzwordId, buzzwordSlot, options.buzzword);
  fitBoardTextToSlot(svg, arenaLeftId, arenaLeftSlot, options.arena);
  fitBoardTextToSlot(svg, arenaRightId, arenaRightSlot, options.arena);
}

function renderBoard3AssembledPreview(container, wedges) {
  const existing = container.querySelector("svg#board-3-root");
  const fitOptions = {
    buzzword: { maxFontSize: 18, minFontSize: 10, horizontalPadding: 18 },
    arena: { maxFontSize: 16, minFontSize: 10, horizontalPadding: 14 }
  };
  if (existing) {
    updateBoardNWedgeText(existing, "wedge-0", wedges?.[0], fitOptions);
    updateBoardNWedgeText(existing, "wedge-1", wedges?.[1], fitOptions);
    updateBoardNWedgeText(existing, "wedge-2", wedges?.[2], fitOptions);
    return;
  }

  loadBoard3SvgMarkup().then((markup) => {
    if (!markup) return;
    const svg = createInlineBoardSvg(markup);
    svg.classList.add("board-assembled-svg");
    updateBoardNWedgeText(svg, "wedge-0", wedges?.[0], fitOptions);
    updateBoardNWedgeText(svg, "wedge-1", wedges?.[1], fitOptions);
    updateBoardNWedgeText(svg, "wedge-2", wedges?.[2], fitOptions);
    container.innerHTML = "";
    container.appendChild(svg);
  });
}

function renderBoard4AssembledPreview(container, wedges) {
  const existing = container.querySelector("svg#board-4-root");
  const fitOptions = {
    buzzword: { maxFontSize: 20, minFontSize: 10, horizontalPadding: 18 },
    arena: { maxFontSize: 17, minFontSize: 10, horizontalPadding: 14 }
  };
  if (existing) {
    updateBoardNWedgeText(existing, "wedge-0", wedges?.[0], fitOptions);
    updateBoardNWedgeText(existing, "wedge-1", wedges?.[1], fitOptions);
    updateBoardNWedgeText(existing, "wedge-2", wedges?.[2], fitOptions);
    updateBoardNWedgeText(existing, "wedge-3", wedges?.[3], fitOptions);
    return;
  }

  loadBoard4SvgMarkup().then((markup) => {
    if (!markup) return;
    const svg = createInlineBoardSvg(markup);
    svg.classList.add("board-assembled-svg");
    updateBoardNWedgeText(svg, "wedge-0", wedges?.[0], fitOptions);
    updateBoardNWedgeText(svg, "wedge-1", wedges?.[1], fitOptions);
    updateBoardNWedgeText(svg, "wedge-2", wedges?.[2], fitOptions);
    updateBoardNWedgeText(svg, "wedge-3", wedges?.[3], fitOptions);
    container.innerHTML = "";
    container.appendChild(svg);
  });
}

function renderBoard6AssembledPreview(container, wedges) {
  const existing = container.querySelector("svg#board-6-root");
  const fitOptions = {
    buzzword: { maxFontSize: 17, minFontSize: 10, horizontalPadding: 18 },
    arena: { maxFontSize: 14, minFontSize: 10, horizontalPadding: 14 }
  };
  if (existing) {
    updateBoardNWedgeText(existing, "wedge-0", wedges?.[0], fitOptions);
    updateBoardNWedgeText(existing, "wedge-1", wedges?.[1], fitOptions);
    updateBoardNWedgeText(existing, "wedge-2", wedges?.[2], fitOptions);
    updateBoardNWedgeText(existing, "wedge-3", wedges?.[3], fitOptions);
    updateBoardNWedgeText(existing, "wedge-4", wedges?.[4], fitOptions);
    updateBoardNWedgeText(existing, "wedge-5", wedges?.[5], fitOptions);
    return;
  }

  loadBoard6SvgMarkup().then((markup) => {
    if (!markup) return;
    const svg = createInlineBoardSvg(markup);
    svg.classList.add("board-assembled-svg");
    updateBoardNWedgeText(svg, "wedge-0", wedges?.[0], fitOptions);
    updateBoardNWedgeText(svg, "wedge-1", wedges?.[1], fitOptions);
    updateBoardNWedgeText(svg, "wedge-2", wedges?.[2], fitOptions);
    updateBoardNWedgeText(svg, "wedge-3", wedges?.[3], fitOptions);
    updateBoardNWedgeText(svg, "wedge-4", wedges?.[4], fitOptions);
    updateBoardNWedgeText(svg, "wedge-5", wedges?.[5], fitOptions);
    container.innerHTML = "";
    container.appendChild(svg);
  });
}

function fitSvgTextToSlot(svg, textId, slotId) {
  const textEl = svg.querySelector(`#${textId}`);
  const slotEl = svg.querySelector(`#${slotId}`);
  if (!textEl || !slotEl) return;

  if (!textEl.dataset.baseSize) {
    const base = Number(textEl.getAttribute("font-size")) || 16;
    textEl.dataset.baseSize = String(base);
  }
  const baseSize = Number(textEl.dataset.baseSize) || 16;
  textEl.setAttribute("font-size", baseSize);

  if (!textEl.textContent || !textEl.textContent.trim()) return;

  const slotBox = slotEl.getBBox();
  const textBox = textEl.getBBox();
  if (!slotBox.width || !slotBox.height || !textBox.width || !textBox.height) return;

  const maxWidth = slotBox.width * 0.86;
  const maxHeight = slotBox.height * 0.75;
  const scale = Math.min(maxWidth / textBox.width, maxHeight / textBox.height, 1);
  const nextSize = Math.max(Math.floor(baseSize * scale), 10);
  textEl.setAttribute("font-size", nextSize);
}

function updateWedgeSvgText(svg, wedge) {
  const entries = [
    {
      value: formatBuzzwordLabel(wedge.buzzwordName || ""),
      textId: "buzzword-text",
      slotId: "buzzword-slot"
    },
    {
      value: wedge.arena1Name || "",
      textId: "arena-left-text",
      slotId: "arena-left-slot"
    },
    {
      value: wedge.arena2Name || "",
      textId: "arena-right-text",
      slotId: "arena-right-slot"
    }
  ];

  entries.forEach(({ value, textId, slotId }) => {
    const textEl = svg.querySelector(`#${textId}`);
    if (!textEl) return;
    textEl.textContent = value;
    fitSvgTextToSlot(svg, textId, slotId);
  });
}

function createWedgePreview(wedge, className = "wedge-preview", sizeVariant = "size-multi") {
  const wrapper = document.createElement("div");
  wrapper.className = className;
  wrapper.classList.add(sizeVariant === "size-2" ? "wedge-size-2" : "wedge-size-multi");
  wrapper.dataset.previewStyle = "svg";
  loadWedgeSvgMarkup().then((markup) => {
    if (!markup) return;
    const svg = createInlineWedgeSvg(markup);
    svg.classList.add("wedge-svg");
    updateWedgeSvgText(svg, wedge);
    wrapper.innerHTML = "";
    wrapper.appendChild(svg);
  });
  return wrapper;
}

function createBoardWedgeOverlay(wedge, placement, sizeVariant = "size-multi") {
  const wrapper = document.createElement("div");
  wrapper.className = "board-wedge";
  wrapper.classList.add(sizeVariant === "size-2" ? "wedge-size-2" : "wedge-size-multi");
  wrapper.style.left = `${placement.x}%`;
  wrapper.style.top = `${placement.y}%`;
  wrapper.style.setProperty("--rotation", `${placement.rotation || 0}deg`);

  wrapper.appendChild(createWedgeContent(wedge));
  return wrapper;
}

function closeAllPickers(except) {
  document.querySelectorAll(".wedge-picker-menu.open").forEach((menu) => {
    if (menu !== except) {
      menu.classList.remove("open");
      menu.parentElement?.classList.remove("is-open");
    }
  });
}

function buildPickerMenu(slot, wedgeIndex, trigger) {
  const menu = document.createElement("div");
  menu.className = "wedge-picker-menu";
  menu.addEventListener("mousedown", (e) => e.stopPropagation());
  menu.addEventListener("click", (e) => e.stopPropagation());

  const search = document.createElement("input");
  search.type = "text";
  search.placeholder = "Search";
  search.className = "wedge-picker-search";
  search.addEventListener("click", (e) => e.stopPropagation());

  const list = document.createElement("div");
  list.className = "wedge-picker-options";

  const renderOptions = (filter = "") => {
    list.innerHTML = "";
    const source = slot === "buzzword" ? getAllBuzzwords() : getAllArenas();
    const filtered = source.filter((item) => item.name.toLowerCase().includes(filter.toLowerCase())) || [];
    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "muted picker-empty";
      empty.textContent = "No matches";
      list.appendChild(empty);
      return;
    }
    filtered.forEach((entry) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = slot === "buzzword" ? formatBuzzwordLabel(entry.name) : entry.name;
      btn.addEventListener("click", () => {
        state.activeWedgeIndex = wedgeIndex;
        state.activeWedgeSlot = slot;
        applyEntryToWedge(wedgeIndex, slot, entry);
        trigger.textContent = slot === "buzzword" ? formatBuzzwordLabel(entry.name) : entry.name;
        closeAllPickers();
      });
      list.appendChild(btn);
    });
  };

  search.addEventListener("input", (e) => renderOptions(e.target.value));

  const quickCreateWrap = document.createElement("div");
  quickCreateWrap.className = "picker-quick-create";
  const quickInput = document.createElement("input");
  quickInput.type = "text";
  quickInput.placeholder = slot === "buzzword" ? "New buzzword" : "New arena";
  quickInput.addEventListener("click", (e) => e.stopPropagation());

  const createEntry = (visibility) => {
    const value = quickInput.value.trim();
    if (!value) return;
    const source = slot === "buzzword" ? getAllBuzzwords() : getAllArenas();
    const existing = findEntryByName(value, source);
    const entry = existing || (slot === "buzzword" ? ensureCustomBuzzword(value, visibility) : ensureCustomArena(value, visibility));
    quickInput.value = "";
    chooser.classList.remove("open");
    state.activeWedgeIndex = wedgeIndex;
    state.activeWedgeSlot = slot;
    applyEntryToWedge(wedgeIndex, slot, entry);
    trigger.textContent = slot === "buzzword" ? formatBuzzwordLabel(entry.name) : entry.name;
    if (visibility === "commons") {
      setBoardBuilderStatus(
        slot === "buzzword"
          ? "Shared buzzword published to Game Commons. Now visible in Discursive Battlegrounds."
          : "Shared transition arena published to Game Commons. Now visible in Discursive Battlegrounds."
      );
      renderDiscursiveBattleground();
    } else {
      setBoardBuilderStatus(
        slot === "buzzword"
          ? "Buzzword saved privately to your Board Builder options."
          : "Transition arena saved privately to your Board Builder options."
      );
    }
    closeAllPickers();
  };

  const quickBtn = document.createElement("button");
  quickBtn.type = "button";
  quickBtn.textContent = "Add";
  quickBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const value = quickInput.value.trim();
    if (!value) return;
    const source = slot === "buzzword" ? getAllBuzzwords() : getAllArenas();
    const existing = findEntryByName(value, source);
    if (existing) {
      state.activeWedgeIndex = wedgeIndex;
      state.activeWedgeSlot = slot;
      applyEntryToWedge(wedgeIndex, slot, existing);
      trigger.textContent = slot === "buzzword" ? formatBuzzwordLabel(existing.name) : existing.name;
      closeAllPickers();
      return;
    }
    chooser.classList.add("open");
  });

  const chooser = document.createElement("div");
  chooser.className = "picker-visibility-choice";
  const chooserLabel = document.createElement("p");
  chooserLabel.className = "muted picker-visibility-label";
  chooserLabel.textContent = "Where should this be saved?";
  const privateBtn = document.createElement("button");
  privateBtn.type = "button";
  privateBtn.textContent = "Private";
  privateBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    createEntry("private");
  });
  const commonsBtn = document.createElement("button");
  commonsBtn.type = "button";
  commonsBtn.textContent = "Game Commons";
  commonsBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    createEntry("commons");
  });
  chooser.appendChild(chooserLabel);
  chooser.appendChild(privateBtn);
  chooser.appendChild(commonsBtn);
  quickCreateWrap.appendChild(quickInput);
  quickCreateWrap.appendChild(quickBtn);
  quickCreateWrap.appendChild(chooser);

  menu.appendChild(search);
  menu.appendChild(list);
  menu.appendChild(quickCreateWrap);
  renderOptions();
  return menu;
}

function buildWedgeField(label, slot, value, wedgeIndex) {
  const field = document.createElement("div");
  field.className = "wedge-field wedge-picker";
  const lbl = document.createElement("label");
  lbl.textContent = label;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "wedge-picker-trigger";
  if (value) {
    trigger.textContent = slot === "buzzword" ? formatBuzzwordLabel(value) : value;
  } else {
    trigger.textContent = `Select ${label}`;
  }

  const menu = buildPickerMenu(slot, wedgeIndex, trigger);

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    state.activeWedgeIndex = wedgeIndex;
    state.activeWedgeSlot = slot;
    const isOpen = menu.classList.contains("open");
    closeAllPickers(menu);
    if (!isOpen) {
      menu.classList.add("open");
      field.classList.add("is-open");
      menu.querySelector("input")?.focus();
    }
  });

  field.appendChild(lbl);
  field.appendChild(trigger);
  field.appendChild(menu);
  return field;
}

function renderWedgeBuilder() {
  const container = document.getElementById("wedge-builder");
  if (!container || !state.activeBoard) return;
  container.innerHTML = "";
  const sizeVariant = state.activeBoard.size === 2 ? "size-2" : "size-multi";
  state.activeBoard.wedges.forEach((wedge, idx) => {
    const card = document.createElement("div");
    card.className = `wedge-card${state.activeWedgeIndex === idx ? " active" : ""}`;
    card.addEventListener("click", () => setActiveWedge(idx));

    card.appendChild(createWedgePreview(wedge, "wedge-preview", sizeVariant));

    const fields = document.createElement("div");
    fields.className = "wedge-fields";
    fields.appendChild(buildWedgeField("Buzzword", "buzzword", wedge.buzzwordName, idx));
    fields.appendChild(buildWedgeField("Arena 1", "arena1", wedge.arena1Name, idx));
    fields.appendChild(buildWedgeField("Arena 2", "arena2", wedge.arena2Name, idx));

    card.appendChild(fields);
    container.appendChild(card);
  });
}

function renderBuzzwordLibrary() {
  const container = document.getElementById("buzzword-library");
  if (!container) return;
  container.innerHTML = "";
  getAllBuzzwords().forEach((entry) => {
    const item = document.createElement("div");
    item.className = "library-card";
    if (entry.imagePath) {
      const img = document.createElement("img");
      img.src = entry.imagePath;
      img.alt = entry.name;
      item.appendChild(img);
    }
    const meta = document.createElement("div");
    const title = document.createElement("h4");
    title.textContent = entry.name;
    meta.appendChild(title);
    item.appendChild(meta);
    item.addEventListener("click", () => {
      const wedgeIdx = state.activeWedgeIndex || 0;
      state.activeWedgeSlot = "buzzword";
      applyEntryToWedge(wedgeIdx, "buzzword", entry);
    });
    container.appendChild(item);
  });
}

function renderArenaLibrary() {
  const container = document.getElementById("arena-library");
  if (!container) return;
  container.innerHTML = "";
  getAllArenas().forEach((entry) => {
    const item = document.createElement("div");
    item.className = "library-card";
    if (entry.imagePath) {
      const img = document.createElement("img");
      img.src = entry.imagePath;
      img.alt = entry.name;
      item.appendChild(img);
    }
    const meta = document.createElement("div");
    const title = document.createElement("h4");
    title.textContent = entry.name;
    meta.appendChild(title);
    item.appendChild(meta);
    item.addEventListener("click", () => {
      const wedgeIdx = state.activeWedgeIndex || 0;
      const slot = state.activeWedgeSlot && state.activeWedgeSlot.startsWith("arena") ? state.activeWedgeSlot : "arena1";
      applyEntryToWedge(wedgeIdx, slot, entry);
    });
    container.appendChild(item);
  });
}

function renderBoardLibrary() {
  const container = document.getElementById("board-library-list");
  if (!container) return;
  container.innerHTML = "";
  if (!state.boards.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No boards saved yet.";
    container.appendChild(empty);
    return;
  }

  const sorted = [...state.boards].sort((a, b) => {
    const aDate = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const bDate = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return bDate - aDate;
  });

  sorted.forEach((board) => {
    const item = document.createElement("div");
    item.className = "board-library-item";
    const info = document.createElement("div");
    const name = document.createElement("p");
    name.textContent = board.name || "Untitled Board";
    const meta = document.createElement("div");
    meta.className = "deck-library-meta";
    meta.textContent = `${board.size} wedges · ${board.wedges?.length || 0} slots`;
    info.appendChild(name);
    info.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "board-library-actions";
    const loadBtn = document.createElement("button");
    loadBtn.textContent = "Load";
    loadBtn.addEventListener("click", () => {
      loadBoardIntoBuilder(board.id);
      setActiveSection("board");
    });
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteBoard(board.id));
    actions.appendChild(loadBtn);
    actions.appendChild(delBtn);

    item.appendChild(info);
    item.appendChild(actions);
    container.appendChild(item);
  });
}

function renderBoardPreviewInto(container, board, options = {}) {
  if (!container || !board) return;
  const size = Number(board.size || 4);
  container.innerHTML = "";
  container.dataset.size = String(size);
  container.classList.toggle("is-readonly", Boolean(options.readonly));

  if (size === 2) {
    container.style.setProperty("--board-template", "none");
    renderBoard2AssembledPreview(container, board.wedges);
    return;
  }
  if (size === 3) {
    container.style.setProperty("--board-template", "none");
    renderBoard3AssembledPreview(container, board.wedges);
    return;
  }
  if (size === 4) {
    container.style.setProperty("--board-template", "none");
    renderBoard4AssembledPreview(container, board.wedges);
    return;
  }
  if (size === 6) {
    container.style.setProperty("--board-template", "none");
    renderBoard6AssembledPreview(container, board.wedges);
    return;
  }

  const template = getBoardTemplate(size);
  container.style.setProperty("--board-template", `url('${template}')`);
  const sizeVariant = size === 2 ? "size-2" : "size-multi";
  const placements = WEDGE_POSITIONS[size] || [];
  placements.forEach((placement, idx) => {
    const wedge = board.wedges[idx];
    if (!wedge) return;
    const overlay = createBoardWedgeOverlay(wedge, placement, sizeVariant);
    container.appendChild(overlay);
  });
}

function renderAssembledBoardPreview() {
  const container = document.getElementById("board-assembled-preview");
  if (!container || !state.activeBoard) return;
  renderBoardPreviewInto(container, state.activeBoard, { readonly: false });
}

// Board export pipeline: assemble a clean SVG, then export SVG/PNG/PDF.
function sanitizeFileName(value) {
  return (value || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60) || "board";
}

function getBoardExportBaseName(board) {
  const name = sanitizeFileName(board?.name || "board");
  const size = Number(board?.size || 0);
  return `${name}_${size}-wedges`;
}

function getSvgDimensions(svg) {
  const viewBox = svg.getAttribute("viewBox");
  if (viewBox) {
    const parts = viewBox.split(/\s+/).map(Number);
    if (parts.length === 4 && parts[2] && parts[3]) {
      return { width: parts[2], height: parts[3] };
    }
  }
  const width = Number(svg.getAttribute("width")) || 0;
  const height = Number(svg.getAttribute("height")) || 0;
  return { width, height };
}

function getBoardFitOptions(size) {
  if (size === 3) {
    return {
      buzzword: { maxFontSize: 18, minFontSize: 10, horizontalPadding: 18 },
      arena: { maxFontSize: 16, minFontSize: 10, horizontalPadding: 14 }
    };
  }
  if (size === 4) {
    return {
      buzzword: { maxFontSize: 20, minFontSize: 10, horizontalPadding: 18 },
      arena: { maxFontSize: 17, minFontSize: 10, horizontalPadding: 14 }
    };
  }
  if (size === 6) {
    return {
      buzzword: { maxFontSize: 17, minFontSize: 10, horizontalPadding: 18 },
      arena: { maxFontSize: 14, minFontSize: 10, horizontalPadding: 14 }
    };
  }
  return {
    buzzword: { maxFontSize: 22, minFontSize: 12, horizontalPadding: 18 },
    arena: { maxFontSize: 16, minFontSize: 10, horizontalPadding: 14 }
  };
}

async function buildBoardSvgExport(board) {
  const size = Number(board?.size || 0);
  let markup = null;

  if (size === 2) markup = await loadBoard2SvgMarkup();
  if (size === 3) markup = await loadBoard3SvgMarkup();
  if (size === 4) markup = await loadBoard4SvgMarkup();
  if (size === 6) markup = await loadBoard6SvgMarkup();
  if (!markup) return null;

  const svg = createInlineBoardSvg(markup);
  svg.classList.remove("board-assembled-svg");

  if (size === 2) {
    updateBoard2WedgeText(svg, "wedge-0", board.wedges?.[0]);
    updateBoard2WedgeText(svg, "wedge-1", board.wedges?.[1]);
  } else {
    const fitOptions = getBoardFitOptions(size);
    for (let i = 0; i < size; i += 1) {
      updateBoardNWedgeText(svg, `wedge-${i}`, board.wedges?.[i], fitOptions);
    }
  }

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svg);
  const header = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
  const { width, height } = getSvgDimensions(svg);
  return { svg, svgString: `${header}${svgString}`, width, height };
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function createBoardCanvas(board, scale = 3) {
  const exportData = await buildBoardSvgExport(board);
  if (!exportData) return null;

  const { svgString, width, height } = exportData;
  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));

  await new Promise((resolve, reject) => {
    img.onload = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unavailable"));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to render board SVG"));
    };
    img.src = url;
  });

  return { canvas, width, height };
}

async function exportBoardSvg(board, filenameBase) {
  const exportData = await buildBoardSvgExport(board);
  if (!exportData) return;
  const base = filenameBase || getBoardExportBaseName(board);
  const filename = `${base}.svg`;
  const blob = new Blob([exportData.svgString], { type: "image/svg+xml;charset=utf-8" });
  downloadBlob(blob, filename);
}

async function exportBoardPng(board, scale = 3, filenameBase) {
  const result = await createBoardCanvas(board, scale);
  if (!result) return;
  const { canvas } = result;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const base = filenameBase || getBoardExportBaseName(board);
    const filename = `${base}.png`;
    downloadBlob(blob, filename);
  }, "image/png");
}

function getFitSize(pageW, pageH, imgW, imgH, margin) {
  const availW = pageW - margin * 2;
  const availH = pageH - margin * 2;
  const scale = Math.min(availW / imgW, availH / imgH);
  return { width: imgW * scale, height: imgH * scale };
}

async function exportBoardPdf(board, mode, filenameBase) {
  const result = await createBoardCanvas(board, 3);
  if (!result) return;
  const { canvas } = result;
  const imageData = canvas.toDataURL("image/png");

  const jspdf = window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF : null;
  if (!jspdf) {
    alert("PDF export is unavailable. Please check the jsPDF library.");
    return;
  }

  const margin = 10;
  const imgW = canvas.width;
  const imgH = canvas.height;
  const aspect = imgW / imgH;
  const isLandscape = aspect >= 1;

  if (mode === "a4-tiled") {
    const a3Pdf = new jspdf({
      orientation: isLandscape ? "l" : "p",
      unit: "mm",
      format: "a3"
    });
    const a3W = a3Pdf.internal.pageSize.getWidth();
    const a3H = a3Pdf.internal.pageSize.getHeight();
    const fitA3 = getFitSize(a3W, a3H, imgW, imgH, margin);
    const boardWmm = fitA3.width;
    const boardHmm = fitA3.height;

    const pdf = new jspdf({
      orientation: isLandscape ? "l" : "p",
      unit: "mm",
      format: "a4"
    });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const availW = pageW - margin * 2;
    const availH = pageH - margin * 2;
    const overlap = 5;
    const stepW = availW - overlap;
    const stepH = availH - overlap;
    const cols = Math.max(1, Math.ceil(boardWmm / stepW));
    const rows = Math.max(1, Math.ceil(boardHmm / stepH));

    let pageIndex = 0;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        if (pageIndex > 0) pdf.addPage();
        pdf.setFillColor(255, 255, 255);
        pdf.rect(0, 0, pageW, pageH, "F");
        const x = margin - col * stepW;
        const y = margin - row * stepH;
        pdf.addImage(imageData, "PNG", x, y, boardWmm, boardHmm);
        pageIndex += 1;
      }
    }

    const base = filenameBase || getBoardExportBaseName(board);
    const filename = `${base}_A4-tiled.pdf`;
    pdf.save(filename);
    return;
  }

  const format = mode === "a3" ? "a3" : "a4";
  const pdf = new jspdf({
    orientation: isLandscape ? "l" : "p",
    unit: "mm",
    format
  });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const fit = getFitSize(pageW, pageH, imgW, imgH, margin);
  const x = (pageW - fit.width) / 2;
  const y = (pageH - fit.height) / 2;
  pdf.setFillColor(255, 255, 255);
  pdf.rect(0, 0, pageW, pageH, "F");
  pdf.addImage(imageData, "PNG", x, y, fit.width, fit.height);
  const suffix = mode === "a3" ? "A3" : "A4";
  const base = filenameBase || getBoardExportBaseName(board);
  const filename = `${base}_${suffix}.pdf`;
  pdf.save(filename);
}

async function handleBoardExport(action) {
  if (!state.activeBoard) return;
  if (action === "svg") {
    await exportBoardSvg(state.activeBoard);
    return;
  }
  if (action === "png") {
    await exportBoardPng(state.activeBoard, 3);
    return;
  }
  if (action === "pdf-a4") {
    await exportBoardPdf(state.activeBoard, "a4");
    return;
  }
  if (action === "pdf-a3") {
    await exportBoardPdf(state.activeBoard, "a3");
    return;
  }
  if (action === "pdf-a4-tiled") {
    await exportBoardPdf(state.activeBoard, "a4-tiled");
  }
}

function renderBoardBuilder() {
  const board = state.activeBoard || createEmptyBoard();
  const nameInput = document.getElementById("board-name");
  const sizeSelect = document.getElementById("board-size");
  const saveBtn = document.getElementById("board-save");
  const deleteBtn = document.getElementById("board-delete");
  const statusEl = document.getElementById("board-status");

  if (nameInput && document.activeElement !== nameInput) {
    nameInput.value = board.name || "";
  }
  if (sizeSelect) sizeSelect.value = String(board.size || 4);

  const validation = validateBoard(board);
  if (saveBtn) saveBtn.disabled = !validation.valid;
  if (deleteBtn) deleteBtn.disabled = !state.boards.find((b) => b.id === board.id);
  if (statusEl && validation.valid && !statusEl.textContent) {
    statusEl.textContent = "";
  }

  renderWedgeBuilder();
  renderBoardLibrary();
  renderAssembledBoardPreview();
  renderCustomQuickLists();
}

// Edition Builder
function setActiveEdition(edition) {
  const base = createEmptyEdition();
  state.activeEdition = normalizeEditionRecord({ ...base, ...edition });
  renderEditionBuilder();
}

function getDecksByType(type) {
  return (state.decks || []).filter((deck) => deck.type === type);
}

function findBoardById(id) {
  return (state.boards || []).find((b) => b.id === id);
}

function findDeckById(id) {
  return (state.decks || []).find((d) => d.id === id);
}

function renderEditionSelect(selectEl, items, selectedId, placeholder, emptyText, formatter, onChange) {
  if (!selectEl) return;
  selectEl.innerHTML = "";
  const placeholderOpt = document.createElement("option");
  placeholderOpt.value = "";
  placeholderOpt.textContent = placeholder;
  selectEl.appendChild(placeholderOpt);

  if (!items.length) {
    const emptyOpt = document.createElement("option");
    emptyOpt.value = "";
    emptyOpt.disabled = true;
    emptyOpt.textContent = emptyText;
    selectEl.appendChild(emptyOpt);
    selectEl.value = "";
    return;
  }

  items.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = item.id;
    opt.textContent = formatter ? formatter(item) : item.name || item.id;
    selectEl.appendChild(opt);
  });

  selectEl.disabled = false;
  selectEl.value = selectedId || "";
  selectEl.onchange = onChange;
}

function renderEditionSelectors(edition) {
  const boardSelect = document.getElementById("edition-board");
  const challengeSelect = document.getElementById("edition-challenge-deck");
  const interventionSelect = document.getElementById("edition-intervention-deck");
  const wildcardSelect = document.getElementById("edition-wildcard-deck");

  const boardSummary = document.getElementById("edition-board-summary");
  const challengeSummary = document.getElementById("edition-challenge-summary");
  const interventionSummary = document.getElementById("edition-intervention-summary");
  const wildcardSummary = document.getElementById("edition-wildcard-summary");

  const boards = (state.boards || []).sort((a, b) => (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || ""));
  const challenges = getDecksByType("challenge");
  const interventions = getDecksByType("intervention");
  const wildcards = getDecksByType("wildcard");

  renderEditionSelect(
    boardSelect,
    boards,
    edition.boardId,
    "Select a board",
    "No saved boards found. Create one in the Board Builder.",
    (item) => `${item.name || "Untitled Board"} · ${item.size} wedges`,
    (event) => {
      state.activeEdition.boardId = event.target.value;
      state.activeEdition.updatedAt = new Date().toISOString();
      renderEditionBuilder();
    }
  );

  renderEditionSelect(
    challengeSelect,
    challenges,
    edition.challengeDeckId,
    "Select a challenge deck",
    "No saved challenge decks found. Create one in the Deck Builder first.",
    (item) => `${item.name || "Untitled Deck"} · ${item.cardIds?.length || 0} cards`,
    (event) => {
      state.activeEdition.challengeDeckId = event.target.value;
      state.activeEdition.updatedAt = new Date().toISOString();
      renderEditionBuilder();
    }
  );

  renderEditionSelect(
    interventionSelect,
    interventions,
    edition.interventionDeckId,
    "Select an intervention deck",
    "No saved intervention decks found. Create one in the Deck Builder first.",
    (item) => `${item.name || "Untitled Deck"} · ${item.cardIds?.length || 0} cards`,
    (event) => {
      state.activeEdition.interventionDeckId = event.target.value;
      state.activeEdition.updatedAt = new Date().toISOString();
      renderEditionBuilder();
    }
  );

  renderEditionSelect(
    wildcardSelect,
    wildcards,
    edition.wildcardDeckId,
    "Select a wildcard deck",
    "No saved wildcard decks found. Create one in the Deck Builder first.",
    (item) => `${item.name || "Untitled Deck"} · ${item.cardIds?.length || 0} cards`,
    (event) => {
      state.activeEdition.wildcardDeckId = event.target.value;
      state.activeEdition.updatedAt = new Date().toISOString();
      renderEditionBuilder();
    }
  );

  if (boardSummary) {
    const board = findBoardById(edition.boardId);
    boardSummary.textContent = board ? `${board.name || "Untitled Board"} · ${board.size} wedges` : boards.length ? "Select a board" : "No boards available";
  }

  const deckSummary = (deck, fallback) => deck ? `${deck.name || "Untitled Deck"} · ${deck.cardIds?.length || 0} cards` : fallback;
  if (challengeSummary) challengeSummary.textContent = deckSummary(findDeckById(edition.challengeDeckId), challenges.length ? "Select a challenge deck" : "No challenge decks available");
  if (interventionSummary) interventionSummary.textContent = deckSummary(findDeckById(edition.interventionDeckId), interventions.length ? "Select an intervention deck" : "No intervention decks available");
  if (wildcardSummary) wildcardSummary.textContent = deckSummary(findDeckById(edition.wildcardDeckId), wildcards.length ? "Select a wildcard deck" : "No wildcard decks available");
}

function renderEditionValidation(edition) {
  const container = document.getElementById("edition-validation");
  if (!container) return;
  const board = findBoardById(edition.boardId);
  const wildcardDeck = findDeckById(edition.wildcardDeckId);
  const checks = [];
  checks.push({ ok: Boolean(edition.boardId), label: "Board selected" });
  checks.push({ ok: Boolean(edition.challengeDeckId), label: "Challenge deck selected" });
  checks.push({ ok: Boolean(edition.interventionDeckId), label: "Intervention deck selected" });
  checks.push({ ok: Boolean(edition.wildcardDeckId), label: "Wildcard deck selected" });

  container.innerHTML = "";

  const addRow = (text, ok, hint) => {
    const row = document.createElement("p");
    row.textContent = text;
    row.className = ok ? "form-success" : "muted";
    container.appendChild(row);
    if (!ok && hint) {
      const detail = document.createElement("p");
      detail.className = "form-error";
      detail.textContent = hint;
      container.appendChild(detail);
    }
  };

  checks.forEach((item) => addRow(`${item.ok ? "✓" : "•"} ${item.label}`, item.ok));

  if (board && wildcardDeck) {
    const required = getDeckMinimum("wildcard", board.size);
    const selected = (wildcardDeck.cardIds || []).length;
    const ok = selected >= required;
    const missing = Math.max(0, required - selected);
    addRow(ok ? `✓ Wildcard deck meets minimum (${selected}/${required})` : "• Wildcard deck too small", ok, ok ? "" : `Minimum required: ${required} cards · Current deck size: ${selected} · Add ${missing} more wildcard cards.`);
  }
}

function renderEditionBoardPreview(edition) {
  const container = document.getElementById("edition-board-preview");
  if (!container) return;
  container.innerHTML = "";
  const board = findBoardById(edition.boardId);
  if (board) {
    renderBoardPreviewInto(container, board, { readonly: true });
  } else {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "Select a board to preview.";
    container.appendChild(p);
  }
}

function renderEditionDeckSummary(edition) {
  const container = document.getElementById("edition-deck-summary");
  if (!container) return;
  container.innerHTML = "";
  const decks = [
    { deck: findDeckById(edition.challengeDeckId), label: "Challenge" },
    { deck: findDeckById(edition.interventionDeckId), label: "Intervention" },
    { deck: findDeckById(edition.wildcardDeckId), label: "Wildcard" }
  ];

  decks.forEach(({ deck, label }) => {
    const row = document.createElement("p");
    row.textContent = deck ? `${label}: ${deck.name || "Untitled Deck"} (${deck.cardIds?.length || 0} cards)` : `${label}: not selected`;
    row.className = deck ? "" : "muted";
    container.appendChild(row);
  });
}

function getEditionContributors(edition) {
  const deckIds = [edition.challengeDeckId, edition.interventionDeckId, edition.wildcardDeckId].filter(Boolean);
  const names = new Set();

  deckIds.forEach((deckId) => {
    const deck = findDeckById(deckId);
    if (!deck || !deck.cardIds) return;
    deck.cardIds
      .map((id) => cardsById.get(id))
      .filter(Boolean)
      .forEach((card) => {
        const author = (card.author || "").trim();
        if (author) names.add(author);
      });
  });

  return Array.from(names).sort((a, b) => a.localeCompare(b));
}

function renderEditionContributors(edition) {
  const container = document.getElementById("edition-contributors");
  if (!container) return;
  container.innerHTML = "";

  const authors = getEditionContributors(edition);
  if (!authors.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No author metadata available for the currently selected cards.";
    container.appendChild(empty);
    return;
  }

  const list = document.createElement("ul");
  list.className = "edition-contributor-list";
  authors.forEach((name) => {
    const li = document.createElement("li");
    li.textContent = name;
    list.appendChild(li);
  });
  container.appendChild(list);

  const note = document.createElement("p");
  note.className = "muted";
  note.textContent = "Card artwork artists and patrons will be added here as the platform evolves.";
  container.appendChild(note);
}

function renderEditionStatus(edition) {
  const container = document.getElementById("edition-status-block");
  if (!container) return;
  container.innerHTML = "";
  const meta = document.createElement("div");
  meta.className = "edition-preview-meta";

  const teams = document.createElement("p");
  teams.textContent = edition.teamAName || edition.teamBName ? `Teams: ${edition.teamAName || "Team A"} vs ${edition.teamBName || "Team B"}` : "Teams: add names";
  meta.appendChild(teams);

  const sharing = formatSharingStatus(edition.sharingStatus);
  const shareRow = document.createElement("p");
  shareRow.textContent = `Sharing: ${sharing?.label || "Private"}`;
  meta.appendChild(shareRow);

  const updated = document.createElement("p");
  updated.className = "muted";
  updated.textContent = edition.updatedAt ? `Updated ${new Date(edition.updatedAt).toLocaleString()}` : "Not saved yet";
  meta.appendChild(updated);

  container.appendChild(meta);
}

function renderEditionBuilder() {
  const edition = state.activeEdition || createEmptyEdition();
  const nameInput = document.getElementById("edition-name");
  const descInput = document.getElementById("edition-description");
  const teamAInput = document.getElementById("edition-team-a");
  const teamBInput = document.getElementById("edition-team-b");

  if (nameInput && document.activeElement !== nameInput) nameInput.value = edition.name || "";
  if (descInput && document.activeElement !== descInput) descInput.value = edition.description || "";
  if (teamAInput && document.activeElement !== teamAInput) teamAInput.value = edition.teamAName || "";
  if (teamBInput && document.activeElement !== teamBInput) teamBInput.value = edition.teamBName || "";

  renderEditionSelectors(edition);
  renderEditionValidation(edition);
  renderEditionBoardPreview(edition);
  renderEditionDeckSummary(edition);
  renderEditionStatus(edition);
  renderEditionContributors(edition);
  setEditionExportButtonsEnabled();
}

function handleEditionSave() {
  const statusEl = document.getElementById("edition-status");
  const edition = state.activeEdition || createEmptyEdition();
  const hasAll = edition.boardId && edition.challengeDeckId && edition.interventionDeckId && edition.wildcardDeckId;
  if (!hasAll) {
    if (statusEl) {
      statusEl.className = "form-error";
      statusEl.textContent = "Select a board and all three decks before saving.";
    }
    return;
  }

  edition.updatedAt = new Date().toISOString();
  const normalizedEdition = normalizeEditionRecord(edition);

  const idx = state.editions.findIndex((e) => e.id === normalizedEdition.id);
  if (idx >= 0) {
    const createdAt = state.editions[idx].createdAt || normalizedEdition.createdAt;
    state.editions[idx] = { ...normalizedEdition, createdAt };
  } else {
    normalizedEdition.createdAt = normalizedEdition.createdAt || normalizedEdition.updatedAt;
    state.editions = [...state.editions, normalizedEdition];
  }
  saveEditions(state.editions);
  state.activeEdition = { ...normalizedEdition };
  if (statusEl) {
    statusEl.className = "form-success";
    statusEl.textContent = "Edition saved.";
  }
  renderEditionBuilder();
  renderPrivate();
}

function prepareEditionDraft() {
  const edition = state.activeEdition || createEmptyEdition();
  return normalizeEditionRecord({
    ...edition,
    name: (edition.name || "").trim(),
    description: (edition.description || "").trim(),
    updatedAt: new Date().toISOString()
  });
}

function handleEditionShare() {
  const statusEl = document.getElementById("edition-status");
  const edition = prepareEditionDraft();
  const hasAll = edition.boardId && edition.challengeDeckId && edition.interventionDeckId && edition.wildcardDeckId;
  if (!hasAll) {
    if (statusEl) {
      statusEl.className = "form-error";
      statusEl.textContent = "Select a board and all three decks before sharing.";
    }
    return;
  }
  pendingEditionDraft = edition;
  openShareModal("edition");
}

function finalizeEditionShare(sharingStatus) {
  if (!pendingEditionDraft) return;
  const statusEl = document.getElementById("edition-status");
  const updatedAt = new Date().toISOString();
  const next = normalizeEditionRecord({
    ...pendingEditionDraft,
    sharingStatus,
    updatedAt
  });

  const idx = state.editions.findIndex((edition) => edition.id === next.id);
  if (idx >= 0) {
    const createdAt = state.editions[idx].createdAt || next.createdAt || updatedAt;
    state.editions[idx] = { ...next, createdAt };
  } else {
    next.createdAt = next.createdAt || updatedAt;
    state.editions = [...state.editions, next];
  }

  saveEditions(state.editions);
  state.activeEdition = { ...next };
  renderEditionBuilder();
  renderPrivate();
  renderEditionGallery();
  closeShareModal();
  pendingEditionDraft = null;
  pendingShareTarget = "card";

  const statusMap = {
    private: idx >= 0 ? "Edition updated and saved privately." : "Edition saved privately.",
    friends: idx >= 0 ? "Edition updated and shared with friends." : "Edition shared with friends.",
    commons_pending: idx >= 0 ? "Edition updated and submitted to the Game Commons." : "Edition submitted to the Game Commons."
  };
  if (statusEl) {
    statusEl.className = "form-success";
    statusEl.textContent = statusMap[sharingStatus] || (idx >= 0 ? "Edition updated." : "Edition saved.");
  }
}

document.addEventListener("click", (event) => {
  if (!event.target.closest(".wedge-picker")) {
    closeAllPickers();
  }
});

function renderCustomQuickLists() {
  const buzzListEl = document.getElementById("custom-buzzword-list");
  const arenaListEl = document.getElementById("custom-arena-list");
  if (!buzzListEl || !arenaListEl) return;

  const renderList = (el, items, type) => {
    el.innerHTML = "";
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "muted quick-empty";
      empty.textContent = type === "buzzword" ? "No custom buzzwords yet." : "No custom arenas yet.";
      el.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const chip = document.createElement("span");
      chip.className = "chip-button reference-chip";
      chip.textContent = item.name;

      const meta = document.createElement("span");
      meta.className = "custom-chip-meta";
      meta.textContent = (item.visibility || "private") === "commons" ? "Game Commons" : "Private";

      const row = document.createElement("div");
      row.className = "custom-reference-item";
      row.appendChild(chip);
      row.appendChild(meta);
      row.appendChild(createVocabularySaveButton(item, type === "buzzword" ? "buzzword" : "transition_arena", "reference-save-btn"));
      el.appendChild(row);
    });
  };

  const sortedBuzzwords = [...getCustomBuzzwords()].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  const sortedArenas = [...getCustomArenas()].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  renderList(buzzListEl, sortedBuzzwords.slice(0, 10), "buzzword");
  renderList(arenaListEl, sortedArenas.slice(0, 10), "arena");
}

function saveActiveBoard() {
  const statusEl = document.getElementById("board-status");
  const nameInput = document.getElementById("board-name");
  const sizeSelect = document.getElementById("board-size");
  if (!state.activeBoard) return;
  const size = Number(sizeSelect?.value || state.activeBoard.size || 4);
  state.activeBoard = syncBoardSize(state.activeBoard, size);
  state.activeBoard.name = (nameInput?.value || state.activeBoard.name || "").trim() || "Untitled Board";
  const validation = validateBoard(state.activeBoard);
  if (!validation.valid) {
    if (statusEl) {
      statusEl.className = "form-error";
      statusEl.textContent = validation.reason || "Fill required fields.";
    }
    renderBoardBuilder();
    return;
  }

  const now = new Date().toISOString();
  const board = { ...state.activeBoard, size, updatedAt: now };
  const idx = state.boards.findIndex((b) => b.id === board.id);
  if (idx >= 0) {
    const createdAt = state.boards[idx].createdAt || board.createdAt || now;
    state.boards[idx] = { ...board, createdAt };
  } else {
    board.createdAt = board.createdAt || now;
    state.boards = [...state.boards, board];
  }
  saveBoards(state.boards);
  state.activeBoard = board;
  if (statusEl) {
    statusEl.className = "form-success";
    statusEl.textContent = "Board saved.";
  }
  renderBoardBuilder();
  renderPrivate();
  renderEditionBuilder();
}

function deleteBoard(boardId) {
  state.boards = state.boards.filter((b) => b.id !== boardId);
  saveBoards(state.boards);
  if (state.activeBoard && state.activeBoard.id === boardId) {
    const fallbackSize = state.activeBoard.size || 4;
    const nextBoard = state.boards[0] || createEmptyBoard(fallbackSize);
    setActiveBoard(nextBoard);
  } else {
    renderBoardBuilder();
  }
  renderPrivate();
  renderEditionBuilder();
}

function loadBoardIntoBuilder(boardId) {
  const board = state.boards.find((b) => b.id === boardId);
  if (board) {
    state.activeBoard = syncBoardSize({ ...board }, board.size);
    renderBoardBuilder();
  }
}

function drawCardToCanvas({ canvas, type, title, text, author, source }) {
  if (!canvas) return Promise.resolve();
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve();
  const layout = CARD_LAYOUT[type] || CARD_LAYOUT.challenge;

  return loadTemplateImage(type)
    .then((img) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#0b0d11";
      ctx.shadowColor = "rgba(0,0,0,0.2)";
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#000000";
      drawClampedTextBlock(ctx, text, layout.text);

      if (layout.source) {
        ctx.font = layout.source.font;
        ctx.fillStyle = "#000000";
        const sourceValue = normalizeCardText(source || author, "—");
        const sourceLabel = truncateTextToWidth(ctx, `Source: ${sourceValue}`, layout.source.maxWidth || layout.text.maxWidth);
        ctx.fillText(sourceLabel, layout.source.x, layout.source.y);
      }
    })
    .catch((err) => console.warn("Template failed to load", err));
}

function isInPrivate(cardId) {
  return state.private.includes(cardId);
}

function togglePrivate(cardId) {
  if (isInPrivate(cardId)) {
    state.private = state.private.filter((id) => id !== cardId);
  } else {
    state.private = [...state.private, cardId];
  }
  saveArray(STORAGE_KEYS.private, state.private);
  renderAll();
  updateModalButtons(cardId);
}

function formatSaveCount(count) {
  const value = typeof count === "number" ? count : 0;
  const label = value === 1 ? "person" : "people";
  return `${value} ${label} saved`;
}

function formatSharingStatus(status) {
  if (!status) return null;
  if (status === "private") return { label: "Private", className: "status-private" };
  if (status === "friends") return { label: "Friends", className: "status-friends" };
  if (status === "commons_pending") return { label: "Pending moderation", className: "status-commons_pending" };
  return null;
}

function bookmarkSVG(filled) {
  return `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.5 2A1.5 1.5 0 0 1 5 .5h6A1.5 1.5 0 0 1 12.5 2v13l-4.5-2.7L3.5 15V2z" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
}

function createCardElement(card, options = {}) {
  const { showTypeBadge = true } = options;
  const cardEl = document.createElement("article");
  cardEl.className = "card";
  cardEl.dataset.cardId = card.id;

  // Overlay bookmark save button
  const isSaved = isInPrivate(card.id);
  const saveBtn = document.createElement("button");
  saveBtn.className = `card-save-btn${isSaved ? " is-saved" : ""}`;
  saveBtn.setAttribute("aria-label", isSaved ? "Unsave card" : "Save card");
  saveBtn.title = isSaved ? "Saved" : "Save to your gallery";
  saveBtn.innerHTML = bookmarkSVG(isSaved);
  saveBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    saveBtn.classList.add("pop");
    togglePrivate(card.id);
  });
  cardEl.appendChild(saveBtn);

  const img = document.createElement("img");
  img.src = getCardImage(card);
  img.alt = card.title || card.id;
  cardEl.appendChild(img);

  const body = document.createElement("div");
  body.className = "card-body";

  if (showTypeBadge) {
    const badge = document.createElement("span");
    const normalizedType = normalizeType(card.type);
    badge.className = `badge ${normalizedType}`;
    badge.textContent = formatTypeLabel(normalizedType);
    body.appendChild(badge);
  }

  if (card.isUserCreated) {
    const userFlag = document.createElement("span");
    userFlag.className = "tag user-created";
    userFlag.textContent = "User card";
    body.appendChild(userFlag);

    const sharing = formatSharingStatus(card.sharingStatus);
    if (sharing) {
      const shareTag = document.createElement("span");
      shareTag.className = `card-sharing-tag ${sharing.className}`;
      shareTag.textContent = sharing.label;
      body.appendChild(shareTag);
    }
  }

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = card.title || "Untitled card";
  body.appendChild(title);

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const saves = document.createElement("span");
  saves.textContent = formatSaveCount(card.saveCount);
  footer.appendChild(saves);

  if (card.isUserCreated) {
    const actions = document.createElement("div");
    actions.className = "card-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "icon-button";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      loadUserCardForEdit(card.id);
    });
    actions.appendChild(editBtn);
    footer.appendChild(actions);
  }
  body.appendChild(footer);

  cardEl.appendChild(body);
  cardEl.addEventListener("click", () => openModal(card.id));

  return cardEl;
}

function renderList(cards, container, options = {}) {
  const { showTypeBadge = true, emptyMessage = "Nothing here yet.", emptyHint = "" } = options;
  container.innerHTML = "";
  if (!cards.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state gallery-empty";
    const msg = document.createElement("p");
    msg.textContent = emptyMessage;
    empty.appendChild(msg);
    if (emptyHint) {
      const hint = document.createElement("p");
      hint.className = "muted";
      hint.textContent = emptyHint;
      empty.appendChild(hint);
    }
    container.appendChild(empty);
    return;
  }

  cards.forEach((card) => {
    const el = createCardElement(card, { ...options, showTypeBadge });
    container.appendChild(el);
  });
}

function renderGallery(type) {
  const container = document.getElementById(`${type}-grid`);
  if (!container) return;
  const cards = getPublicCards().filter((card) => card.type === type);
  const tags = getGalleryTags(cards);
  renderTagFilterBar(type, tags);

  const activeTags = state.galleryFilters[type] || [];
  const filtered = filterCardsByTags(cards, activeTags);
  const hasSelection = activeTags.length > 0;
  const emptyMessage = hasSelection ? "No cards match these tags." : "Nothing here yet.";
  const emptyHint = hasSelection ? "Click All to reset the gallery." : "";
  renderList(filtered, container, { showTypeBadge: false, emptyMessage, emptyHint });
}

function renderCardGallery() {
  const container = document.getElementById("card-gallery-grid");
  if (!container) return;

  const filter = state.cardGalleryFilter || "all";
  const allCards = getPublicCards();
  const scopedCards = allCards.filter((card) => filter === "all" || card.type === filter);
  const scopedTags = getGalleryTags(scopedCards).map(normalizeTag);

  const nextTags = (state.cardGalleryTags || [])
    .map(normalizeTag)
    .filter((tag) => tag && scopedTags.includes(tag));
  const uniqueTags = Array.from(new Set(nextTags));
  if (uniqueTags.length !== (state.cardGalleryTags || []).length) {
    state.cardGalleryTags = uniqueTags;
  }

  const cards = uniqueTags.length > 0
    ? filterCardsByTags(scopedCards, uniqueTags)
    : scopedCards;

  const counts = {
    all: allCards.length,
    challenge: allCards.filter((card) => card.type === "challenge").length,
    intervention: allCards.filter((card) => card.type === "intervention").length,
    wildcard: allCards.filter((card) => card.type === "wildcard").length
  };

  const tabs = Array.from(document.querySelectorAll(".card-gallery-tab"));
  tabs.forEach((tab) => {
    const type = tab.dataset.cgFilter || "all";
    tab.classList.toggle("is-active", type === filter);
    const baseLabel = tab.dataset.baseLabel || tab.textContent.split(" (")[0];
    tab.dataset.baseLabel = baseLabel;
    tab.textContent = `${baseLabel} (${counts[type] ?? 0})`;
  });

  renderUnifiedCardGalleryTagFilter(scopedCards);

  const emptyMessage = uniqueTags.length > 0
    ? `No ${filter === "all" ? "cards" : filter + " cards"} match the selected tags.`
    : filter === "all"
      ? "No cards available yet."
      : `No ${filter} cards available.`;
  const emptyHint = uniqueTags.length > 0 ? "Try another tag or clear the filter." : "";
  renderList(cards, container, { showTypeBadge: true, emptyMessage, emptyHint });
}

function getPrivateGalleryDecks(filterType) {
  return (state.decks || [])
    .filter((deck) => {
      if (filterType === "all" || filterType === "deck") return true;
      if (!filterType) return true;
      return deck.type === filterType;
    })
    .sort((a, b) => {
      const aDate = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const bDate = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return bDate - aDate;
    });
}

function createDeckArtifactElement(deck) {
  const el = document.createElement("article");
  el.className = "deck-artifact";
  el.addEventListener("click", () => openDeckModal(deck.id));

  const preview = document.createElement("div");
  preview.className = "deck-artifact-preview";
  const mosaic = document.createElement("div");
  mosaic.className = "deck-mosaic";
  const cardIds = deck.cardIds || [];
  const previewCards = cardIds
    .map((id) => cardsById.get(id))
    .filter(Boolean)
    .slice(0, 6);

  if (previewCards.length) {
    previewCards.forEach((card) => {
      const tile = document.createElement("div");
      tile.className = "deck-mosaic-tile";
      tile.style.backgroundImage = `url(${getCardImage(card)})`;
      mosaic.appendChild(tile);
    });
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "deck-mosaic-placeholder";
    placeholder.textContent = "No cards yet";
    mosaic.appendChild(placeholder);
  }
  preview.appendChild(mosaic);

  const body = document.createElement("div");
  body.className = "deck-artifact-body";

  const typeBadge = document.createElement("span");
  typeBadge.className = `badge ${deck.type}`;
  typeBadge.textContent = deck.type;

  const name = document.createElement("h3");
  name.className = "deck-artifact-title";
  name.textContent = deck.name || "Untitled Deck";

  const meta = document.createElement("p");
  meta.className = "deck-artifact-meta";
  const cardCount = (deck.cardIds || []).length;
  const updated = deck.updatedAt ? new Date(deck.updatedAt).toLocaleDateString() : null;
  meta.textContent = `Board ${deck.boardSize} · ${cardCount} cards${updated ? ` · Updated ${updated}` : ""}`;

  const createdInfo = document.createElement("p");
  createdInfo.className = "deck-artifact-meta muted";
  if (deck.createdAt) {
    createdInfo.textContent = `Created ${new Date(deck.createdAt).toLocaleDateString()}`;
  }

  const footer = document.createElement("div");
  footer.className = "deck-artifact-footer";
  const loadBtn = document.createElement("button");
  loadBtn.textContent = "Open";
  loadBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    openDeckModal(deck.id);
  });
  footer.appendChild(loadBtn);

  body.appendChild(typeBadge);
  body.appendChild(name);
  body.appendChild(meta);
  if (createdInfo.textContent) body.appendChild(createdInfo);

  el.appendChild(preview);
  el.appendChild(body);
  el.appendChild(footer);
  return el;
}

function createBoardArtifactPreview(board) {
  const size = Number(board.size || 4);
  const container = document.createElement("div");
  container.className = "board-artifact-preview";
  container.dataset.size = String(size);
  const template = getBoardTemplate(size);
  container.style.setProperty("--board-template", `url('${template}')`);

  // Thumbnail-only buzzword labels using simplified layout
  const placements = THUMBNAIL_TAG_POSITIONS[size] || [];
  placements.forEach((placement, idx) => {
    const wedge = board.wedges?.[idx];
    if (!wedge || !wedge.buzzwordName) return;
    const label = document.createElement("span");
    label.className = "board-buzz-label";
    label.textContent = wedge.buzzwordName;
    label.style.left = `${placement.x}%`;
    label.style.top = `${placement.y}%`;
    container.appendChild(label);
  });
  return container;
}

function createBoardArtifactElement(board) {
  const el = document.createElement("article");
  el.className = "deck-artifact board-artifact";
  el.addEventListener("click", () => {
    loadBoardIntoBuilder(board.id);
    setActiveSection("board");
  });

  const preview = createBoardArtifactPreview(board);

  const body = document.createElement("div");
  body.className = "deck-artifact-body";

  const typeBadge = document.createElement("span");
  typeBadge.className = "badge board";
  typeBadge.textContent = "BOARD";

  const name = document.createElement("h3");
  name.className = "deck-artifact-title";
  name.textContent = board.name || "Untitled Board";

  const meta = document.createElement("p");
  meta.className = "deck-artifact-meta";
  const filled = (board.wedges || []).filter((w) => w?.buzzwordName || w?.arena1Name || w?.arena2Name).length;
  const updated = board.updatedAt ? new Date(board.updatedAt).toLocaleDateString() : null;
  meta.textContent = `${board.size} wedges · ${filled} filled${updated ? ` · Updated ${updated}` : ""}`;

  const createdInfo = document.createElement("p");
  createdInfo.className = "deck-artifact-meta muted";
  if (board.createdAt) {
    createdInfo.textContent = `Created ${new Date(board.createdAt).toLocaleDateString()}`;
  }

  const footer = document.createElement("div");
  footer.className = "deck-artifact-footer";
  const openBtn = document.createElement("button");
  openBtn.textContent = "Open";
  openBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    loadBoardIntoBuilder(board.id);
    setActiveSection("board");
  });
  footer.appendChild(openBtn);

  body.appendChild(typeBadge);
  body.appendChild(name);
  body.appendChild(meta);
  if (createdInfo.textContent) body.appendChild(createdInfo);

  el.appendChild(preview);
  el.appendChild(body);
  el.appendChild(footer);
  return el;
}

function createEditionArtifactElement(edition) {
  const el = document.createElement("article");
  el.className = "deck-artifact edition-artifact";

  const board = findBoardById(edition.boardId);
  const challengeDeck = findDeckById(edition.challengeDeckId);
  const interventionDeck = findDeckById(edition.interventionDeckId);
  const wildcardDeck = findDeckById(edition.wildcardDeckId);

  const preview = document.createElement("div");
  preview.className = "deck-artifact-preview edition-preview";
  if (board) {
    preview.appendChild(createBoardArtifactPreview(board));
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "deck-mosaic-placeholder";
    placeholder.textContent = "Select a board to preview";
    preview.appendChild(placeholder);
  }

  const miniCards = document.createElement("div");
  miniCards.className = "edition-mini-cards";

  const appendMiniCards = (cardIds = [], variant) => {
    cardIds
      .map((id) => cardsById.get(id))
      .filter(Boolean)
      .slice(0, 2)
      .forEach((card) => {
        const holder = document.createElement("div");
        holder.className = `edition-mini-card mini-${variant}`;
        const img = document.createElement("img");
        img.src = getCardImage(card);
        img.alt = card.title || card.id;
        holder.appendChild(img);
        miniCards.appendChild(holder);
      });
  };

  appendMiniCards(challengeDeck?.cardIds, "challenge");
  appendMiniCards(interventionDeck?.cardIds, "intervention");

  if (miniCards.childElementCount) {
    preview.appendChild(miniCards);
  }

  const body = document.createElement("div");
  body.className = "deck-artifact-body";

  const badge = document.createElement("span");
  badge.className = "badge edition";
  badge.textContent = "EDITION";


  const name = document.createElement("h3");
  name.className = "deck-artifact-title";
  name.textContent = edition.name || "Untitled Edition";

  const meta = document.createElement("p");
  meta.className = "deck-artifact-meta";
  const parts = [];
  if (board) parts.push(`${board.size} wedges`);
  if (challengeDeck) parts.push(`Challenge: ${challengeDeck.cardIds?.length || 0}`);
  if (interventionDeck) parts.push(`Intervention: ${interventionDeck.cardIds?.length || 0}`);
  if (wildcardDeck) parts.push(`Wildcard: ${wildcardDeck.cardIds?.length || 0}`);
  meta.textContent = parts.length ? parts.join(" · ") : "Select board and decks";

  const updated = document.createElement("p");
  updated.className = "deck-artifact-meta muted";
  if (edition.updatedAt) updated.textContent = `Updated ${new Date(edition.updatedAt).toLocaleDateString()}`;

  const footer = document.createElement("div");
  footer.className = "deck-artifact-footer";
  const openBtn = document.createElement("button");
  openBtn.textContent = "Open";
  openBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    setActiveEdition(edition);
    setActiveSection("edition");
  });
  footer.appendChild(openBtn);

  body.appendChild(badge);
  const sharing = formatSharingStatus(edition.sharingStatus);
  if (sharing) {
    const shareTag = document.createElement("span");
    shareTag.className = `card-sharing-tag ${sharing.className}`;
    shareTag.textContent = sharing.label;
    body.appendChild(shareTag);
  }
  body.appendChild(name);
  body.appendChild(meta);
  if (updated.textContent) body.appendChild(updated);

  el.appendChild(preview);
  el.appendChild(body);
  el.appendChild(footer);

  el.addEventListener("click", () => {
    setActiveEdition(edition);
    setActiveSection("edition");
  });

  return el;
}

function resolveSavedVocabularyEntry(record) {
  if (!record) return null;
  const source = record.type === "buzzword" ? getAccessibleBuzzwords() : getAccessibleArenas();
  return source.find((item) => item.id === record.id) || null;
}

function createVocabularyArtifactElement(record) {
  const entry = resolveSavedVocabularyEntry(record);
  const label = entry?.name || record.name || "Untitled";
  const typeLabel = record.type === "buzzword" ? "BUZZWORD" : "TRANSITION ARENA";

  const el = document.createElement("article");
  el.className = "deck-artifact vocabulary-artifact";
  el.addEventListener("click", () => openDiscursiveEntry(record.type, record.id));

  const body = document.createElement("div");
  body.className = "deck-artifact-body";

  const badge = document.createElement("span");
  badge.className = "badge vocabulary";
  badge.textContent = typeLabel;

  const name = document.createElement("h3");
  name.className = "deck-artifact-title";
  name.textContent = label;

  const meta = document.createElement("p");
  meta.className = "deck-artifact-meta";
  meta.textContent = record.sourceType === "commons" ? "Shared in Game Commons" : record.sourceType === "private" ? "Private addition" : "System vocabulary";

  const submeta = document.createElement("p");
  submeta.className = "deck-artifact-meta muted";
  submeta.textContent = record.createdAt ? `Created ${new Date(record.createdAt).toLocaleDateString()}` : "Built into the platform";

  const footer = document.createElement("div");
  footer.className = "deck-artifact-footer";
  const openBtn = document.createElement("button");
  openBtn.textContent = "View in Battlegrounds";
  openBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    openDiscursiveEntry(record.type, record.id);
  });
  footer.appendChild(openBtn);

  body.appendChild(badge);
  body.appendChild(name);
  body.appendChild(meta);
  body.appendChild(submeta);

  el.appendChild(body);
  el.appendChild(footer);
  el.appendChild(createVocabularySaveButton(entry || record, record.type, "vocabulary-artifact-save"));
  return el;
}

function renderPrivate() {
  const container = document.getElementById("private-grid");
  if (!container) return;
  container.innerHTML = "";

  const filter = state.privateFilter;
  const cards = state.private
    .map((id) => cardsById.get(id))
    .filter(Boolean)
    .filter((card) => filter === "all" || (filter !== "deck" && card.type === filter));

  const decks = getPrivateGalleryDecks(filter);
  const boards = (state.boards || []).sort((a, b) => {
    const aDate = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const bDate = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return bDate - aDate;
  });
  const editions = (state.editions || []).sort((a, b) => {
    const aDate = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const bDate = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return bDate - aDate;
  });
  const savedVocabulary = (state.savedVocabulary || [])
    .filter((item) => filter === "all" || item.type === filter)
    .sort((a, b) => new Date(b.savedAt || 0).getTime() - new Date(a.savedAt || 0).getTime());

  let rendered = false;

  if (filter === "deck") {
    decks.forEach((deck) => container.appendChild(createDeckArtifactElement(deck)));
    rendered = decks.length > 0;
  } else if (filter === "board") {
    boards.forEach((board) => container.appendChild(createBoardArtifactElement(board)));
    rendered = boards.length > 0;
  } else if (filter === "edition") {
    editions.forEach((edition) => container.appendChild(createEditionArtifactElement(edition)));
    rendered = editions.length > 0;
  } else if (filter === "buzzword" || filter === "transition_arena") {
    savedVocabulary.forEach((item) => container.appendChild(createVocabularyArtifactElement(item)));
    rendered = savedVocabulary.length > 0;
  } else if (filter === "all") {
    decks.forEach((deck) => container.appendChild(createDeckArtifactElement(deck)));
    boards.forEach((board) => container.appendChild(createBoardArtifactElement(board)));
    editions.forEach((edition) => container.appendChild(createEditionArtifactElement(edition)));
    savedVocabulary.forEach((item) => container.appendChild(createVocabularyArtifactElement(item)));
    cards.forEach((card) => container.appendChild(createCardElement(card, { showTypeBadge: true })));
    rendered = decks.length + boards.length + editions.length + cards.length + savedVocabulary.length > 0;
  } else {
    cards.forEach((card) => container.appendChild(createCardElement(card, { showTypeBadge: false })));
    rendered = cards.length > 0;
  }

  if (!rendered) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Nothing here yet.";
    container.appendChild(empty);
  }
}

const DAO_COLLECTION_MAP = {
  theme: "themes",
  player: "players"
};

function getPlayerTeamVotes(player) {
  if (!player) return { statusQuo: 0, radical: 0 };
  const votes = normalizeTeamVotes(player.teamVotes);
  player.teamVotes = votes;
  return votes;
}

function getPlayerTotalSupport(player) {
  if (!player) return 0;
  const teamVotes = getPlayerTeamVotes(player);
  return (Number(player.votes) || 0) + teamVotes.statusQuo + teamVotes.radical;
}

function getPlayerDominantTeam(player) {
  const teamVotes = getPlayerTeamVotes(player);
  if (!teamVotes.statusQuo && !teamVotes.radical) return "unassigned";
  return teamVotes.radical > teamVotes.statusQuo ? "radical" : "statusQuo";
}

function formatTeamLabel(key) {
  if (key === "radical") return "Radical Alternatives";
  if (key === "unassigned") return "Unassigned (demo)";
  return "Status Quo";
}

function formatCurrency(value) {
  const amount = Number(value) || 0;
  return `€${amount.toLocaleString("en-GB")}`;
}

function formatDashboardDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date TBD";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function formatRelativeFromNow(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const absMs = Math.abs(diffMs);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (absMs < hour) {
    const minutes = Math.max(1, Math.round(absMs / minute));
    return diffMs >= 0 ? `in ${minutes} min` : `${minutes} min ago`;
  }
  if (absMs < day) {
    const hours = Math.max(1, Math.round(absMs / hour));
    return diffMs >= 0 ? `in ${hours} hr` : `${hours} hr ago`;
  }
  const days = Math.max(1, Math.round(absMs / day));
  return diffMs >= 0 ? `in ${days} days` : `${days} days ago`;
}

function formatCountdownLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Countdown unavailable";
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  if (diffMs <= 0) return "Session is live or already started";

  const totalHours = Math.floor(diffMs / (60 * 60 * 1000));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) return `${days}d ${hours}h to go`;
  return `${Math.max(1, hours)}h to go`;
}

function getTopDaoTheme(themes = []) {
  if (!Array.isArray(themes) || !themes.length) return null;
  return themes.reduce((best, current) => {
    if (!best) return current;
    const bestVotes = Number(best.votes) || 0;
    const currentVotes = Number(current.votes) || 0;
    if (currentVotes !== bestVotes) return currentVotes > bestVotes ? current : best;
    const bestTitle = best.title || "";
    const currentTitle = current.title || "";
    return currentTitle.localeCompare(bestTitle) < 0 ? current : best;
  }, null);
}

function getEntryTimestamp(entry) {
  if (!entry) return 0;
  const value = entry.dateIso || entry.date || entry.updatedAt || entry.createdAt || entry.timestamp || 0;
  return new Date(value).getTime() || 0;
}

function getLatestEntry(entries = []) {
  if (!Array.isArray(entries) || !entries.length) return null;
  return entries.reduce((latest, entry) => (getEntryTimestamp(entry) > getEntryTimestamp(latest) ? entry : latest), entries[0]);
}

function getLatestDocumentedUse(cards = []) {
  let latest = null;
  let latestTime = 0;
  cards.forEach((card) => {
    const uses = Array.isArray(card.documentedUses) ? card.documentedUses : [];
    uses.forEach((use) => {
      const parsed = parseDocumentedSessionContext(use.context || "");
      const dateValue = parsed?.dateIso || use.dateIso || use.date || "";
      const time = new Date(dateValue).getTime() || 0;
      if (time > latestTime) {
        latestTime = time;
        latest = use;
      }
    });
  });
  return latestTime ? { entry: latest, time: latestTime } : null;
}

function renderDashboard() {
  const heroTitle = document.getElementById("dashboard-hero-title");
  const heroTheme = document.getElementById("dashboard-hero-theme");
  const heroEvent = document.getElementById("dashboard-hero-event");
  const heroStatus = document.getElementById("dashboard-hero-status");
  const heroCountdown = document.getElementById("dashboard-hero-countdown");
  const heroDescription = document.getElementById("dashboard-hero-description");
  const heroStats = document.getElementById("dashboard-hero-stats");
  const eventsContainer = document.getElementById("dashboard-events-grid");
  const featuredCardsContainer = document.getElementById("dashboard-featured-cards");
  const latestContainer = document.getElementById("dashboard-latest-grid");
  const summaryContainer = document.getElementById("dashboard-summary-list");

  const {
    featuredSession,
    deadlines,
    featuredCards,
    featuredEdition,
    inPersonEvents
  } = DASHBOARD_DATA;

  const topTheme = getTopDaoTheme(state.dao?.themes || []);
  const themeLabel = topTheme?.title || featuredSession.theme;
  const themeVotes = topTheme?.votes ? `${topTheme.votes} votes` : null;
  const openWindow = deadlines.find((item) => item.status === "open");
  const sessionStatus = openWindow ? `${openWindow.label} open` : "Session scheduled";

  if (heroTitle) heroTitle.textContent = featuredSession.title;
  if (heroTheme) heroTheme.textContent = `Theme: ${themeLabel}${themeVotes ? ` · ${themeVotes}` : ""}`;
  if (heroEvent) heroEvent.textContent = featuredSession.eventLabel;
  if (heroStatus) heroStatus.textContent = sessionStatus;
  if (heroCountdown) {
    const dateLabel = formatDashboardDate(featuredSession.countdownTarget);
    heroCountdown.textContent = `${formatCountdownLabel(featuredSession.countdownTarget)} · ${dateLabel}`;
  }
  if (heroDescription) heroDescription.textContent = featuredSession.description;

  if (heroStats) {
    heroStats.innerHTML = "";
    const stats = ["theme-vote", "player-selection", "open-call"].map((key) => deadlines.find((item) => item.key === key)).filter(Boolean);
    stats.forEach((item) => {
      const stat = document.createElement("div");
      stat.className = "dashboard-hero-stat";

      const label = document.createElement("p");
      label.className = "dashboard-hero-stat-label";
      label.textContent = item.label;

      const meta = document.createElement("p");
      meta.className = "dashboard-hero-stat-meta";
      meta.textContent = formatDashboardDate(item.date);

      const status = document.createElement("span");
      status.className = `dashboard-status ${item.status}`;
      status.textContent = item.status;

      stat.appendChild(label);
      stat.appendChild(meta);
      stat.appendChild(status);
      heroStats.appendChild(stat);
    });
  }

  if (eventsContainer) {
    eventsContainer.innerHTML = "";
    (inPersonEvents || []).forEach((event) => {
      const card = document.createElement("article");
      card.className = "dashboard-event-card";

      const title = document.createElement("h4");
      title.textContent = event.title;

      const meta = document.createElement("p");
      meta.className = "dashboard-event-meta";
      meta.textContent = event.meta;

      const description = document.createElement("p");
      description.className = "dashboard-event-description";
      description.textContent = event.description;

      const link = document.createElement("a");
      link.className = "dashboard-event-link";
      link.href = event.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open event page";

      card.appendChild(title);
      card.appendChild(meta);
      card.appendChild(description);
      card.appendChild(link);
      eventsContainer.appendChild(card);
    });
  }

  if (featuredCardsContainer) {
    featuredCardsContainer.innerHTML = "";
    const featured = [...getPublicCards()]
      .sort((a, b) => {
        const diff = (Number(b.saveCount) || 0) - (Number(a.saveCount) || 0);
        if (diff !== 0) return diff;
        return (a.title || a.id || "").localeCompare(b.title || b.id || "");
      })
      .slice(0, 3);

    featured.forEach((card) => {
      const wrapper = document.createElement("div");
      wrapper.className = "dashboard-featured-item";

      const cardEl = createCardElement(card, { showTypeBadge: true });
      cardEl.classList.add("dashboard-featured-card");

      const action = document.createElement("button");
      action.type = "button";
      action.className = "dashboard-inline-link dashboard-featured-action";
      action.textContent = "Open card view";
      action.addEventListener("click", (event) => {
        event.stopPropagation();
        openModal(card.id);
      });

      wrapper.appendChild(cardEl);
      wrapper.appendChild(action);
      featuredCardsContainer.appendChild(wrapper);
    });
  }

  if (latestContainer) {
    latestContainer.innerHTML = "";
    const latestSession = getLatestEntry(state.historicalEditions || []);
    const normalizedEditions = (state.editions || []).map(normalizeEditionRecord);
    const sharedEditions = normalizedEditions.filter((edition) => edition.visibility === "commons");
    const latestSharedEdition = getLatestEntry(sharedEditions);

    const cardsWithUses = getAllCards().filter((card) => Array.isArray(card.documentedUses) && card.documentedUses.length);
    const totalDocumentedUses = cardsWithUses.reduce((sum, card) => sum + card.documentedUses.length, 0);
    const latestUse = getLatestDocumentedUse(cardsWithUses);

    const items = [
      {
        title: "Latest documented edition",
        description: latestSession
          ? `${latestSession.title || "Documented session"} with ${latestSession.documentedUseCount || 0} recorded moves.`
          : "No documented sessions have been archived yet.",
        meta: latestSession
          ? [latestSession.date, latestSession.location].filter(Boolean).join(" · ") || "Documented session"
          : "Archive awaiting first documentation.",
        actionLabel: "Open edition archive",
        actionSection: "edition-gallery"
      },
      {
        title: "Recently updated card profiles",
        description: cardsWithUses.length
          ? `${cardsWithUses.length} cards carry documented play notes across ${totalDocumentedUses} moves.`
          : "No documented card profiles yet.",
        meta: latestUse?.time ? `Latest documented use ${formatRelativeFromNow(latestUse.time)}` : "Documentation feed idle.",
        actionLabel: "Browse card gallery",
        actionSection: "card-gallery"
      },
      {
        title: "Newest shared build",
        description: latestSharedEdition
          ? `${latestSharedEdition.name || latestSharedEdition.title || "Shared edition"} is ready for reuse.`
          : "No shared editions published yet.",
        meta: latestSharedEdition?.updatedAt || latestSharedEdition?.createdAt
          ? `Updated ${formatRelativeFromNow(latestSharedEdition.updatedAt || latestSharedEdition.createdAt)}`
          : "Awaiting first shared release.",
        actionLabel: "Open edition gallery",
        actionSection: "edition-gallery"
      }
    ];

    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "dashboard-latest-card";

      const title = document.createElement("h4");
      title.textContent = item.title;

      const description = document.createElement("p");
      description.className = "dashboard-latest-description";
      description.textContent = item.description;

      const meta = document.createElement("p");
      meta.className = "dashboard-latest-meta";
      meta.textContent = item.meta;

      const action = document.createElement("button");
      action.type = "button";
      action.className = "dashboard-inline-link";
      action.textContent = item.actionLabel;
      action.addEventListener("click", () => setActiveSection(item.actionSection));

      card.appendChild(title);
      card.appendChild(description);
      card.appendChild(meta);
      card.appendChild(action);
      latestContainer.appendChild(card);
    });
  }

  if (summaryContainer) {
    summaryContainer.innerHTML = "";
    const openCallItem = deadlines.find((item) => item.key === "open-call");
    const latestSession = getLatestEntry(state.historicalEditions || []);
    const normalizedEditions = (state.editions || []).map(normalizeEditionRecord);
    const sharedEditions = normalizedEditions.filter((edition) => edition.visibility === "commons");
    const latestSharedEdition = getLatestEntry(sharedEditions);
    const featuredEditionLabel = latestSharedEdition?.name || latestSharedEdition?.title || featuredEdition.title;
    const summaryRows = [
      { label: "Session status", value: sessionStatus },
      { label: "Open calls active", value: openCallItem?.status === "open" ? "Yes" : "Upcoming" },
      { label: "Featured edition", value: featuredEditionLabel },
      { label: "New cards this month", value: `${featuredCards.totalNewThisMonth}` },
      {
        label: "Latest documented session",
        value: latestSession ? latestSession.title || "Documented session" : "None yet"
      }
    ];

    summaryRows.forEach((item) => {
      const row = document.createElement("div");
      row.className = "dashboard-summary-item";
      const label = document.createElement("p");
      label.className = "dashboard-summary-label";
      label.textContent = item.label;
      const value = document.createElement("p");
      value.className = "dashboard-summary-value";
      value.textContent = item.value;
      row.appendChild(label);
      row.appendChild(value);
      summaryContainer.appendChild(row);
    });
  }
}

function getDiscursiveArenaIdsForBuzzword(buzzwordOrId) {
  const buzzword = typeof buzzwordOrId === "string"
    ? getDiscursiveBuzzwords().find((item) => item.id === buzzwordOrId)
    : buzzwordOrId;
  if (!buzzword) return [];
  if (Array.isArray(buzzword.associations) && buzzword.associations.length) {
    return normalizeDiscursiveAssociations(buzzword.associations);
  }
  const linked = DISCURSIVE_RELATIONSHIP_MAP[buzzword.id];
  return Array.isArray(linked) ? linked : [];
}

function buildDiscursiveArenaIndex(buzzwords = getDiscursiveBuzzwords()) {
  const byArena = new Map();
  buzzwords.forEach((buzzword) => {
    const arenaIds = getDiscursiveArenaIdsForBuzzword(buzzword);
    arenaIds.forEach((arenaId) => {
      if (!byArena.has(arenaId)) byArena.set(arenaId, []);
      byArena.get(arenaId).push(buzzword.id);
    });
  });
  return byArena;
}

function getDiscursiveViewData() {
  const buzzwords = getDiscursiveBuzzwords();
  const arenas = getDiscursiveArenas();
  const arenaById = new Map(arenas.map((item) => [item.id, item]));
  const buzzwordById = new Map(buzzwords.map((item) => [item.id, item]));
  const arenaIndex = buildDiscursiveArenaIndex(buzzwords);
  return { buzzwords, arenas, arenaById, buzzwordById, arenaIndex };
}

function ensureDiscursiveFiltersLoaded(viewData) {
  const buzzwordSelect = document.getElementById("db-buzzword-filter");
  const arenaSelect = document.getElementById("db-arena-filter");
  if (!buzzwordSelect || !arenaSelect) return;

  buzzwordSelect.innerHTML = '<option value="all">All buzzwords</option>';
  arenaSelect.innerHTML = '<option value="all">All transition arenas</option>';

  viewData.buzzwords.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = formatBuzzwordLabel(item.name);
    buzzwordSelect.appendChild(option);
  });

  viewData.arenas.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    arenaSelect.appendChild(option);
  });

  if (buzzwordSelect.value !== discursiveState.buzzwordFilter) {
    buzzwordSelect.value = discursiveState.buzzwordFilter;
  }
  if (arenaSelect.value !== discursiveState.arenaFilter) {
    arenaSelect.value = discursiveState.arenaFilter;
  }
}

const ARENA_FIELD_ALIASES = {
  "skill sharing platform": "skill-sharing",
  "skill sharing": "skill-sharing",
  "platform cooperative": "platform-coop",
  "platform coop": "platform-coop",
  "co ownership": "co-ownership",
  "time bank": "time-bank",
  "participatory budgeting": "participatory-budgeting",
  "doughnut economics": "doughnut",
  "carbon credits": "carbon-credits",
  "ecovillage": "ecovillage",
  "happiness": "happiness",
  "universal basic something": "ubs"
};

function normalizeArenaKey(value) {
  return (value || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function buildArenaLabelIndex(arenas) {
  const index = new Map();
  arenas.forEach((arena) => {
    const nameKey = normalizeArenaKey(arena.name);
    if (nameKey) index.set(nameKey, arena.id);
    const idKey = normalizeArenaKey(String(arena.id || "").replace(/-/g, " "));
    if (idKey) index.set(idKey, arena.id);
  });
  Object.entries(ARENA_FIELD_ALIASES).forEach(([label, arenaId]) => {
    const key = normalizeArenaKey(label);
    if (key && arenaId) index.set(key, arenaId);
  });
  return index;
}

function getArenaIdForField(fieldLabel, labelIndex) {
  const key = normalizeArenaKey(fieldLabel);
  if (!key) return null;
  return labelIndex.get(key) || null;
}

function buildArenaDocumentedUseIndex(arenas, cards) {
  const labelIndex = buildArenaLabelIndex(arenas);
  const index = new Map();
  arenas.forEach((arena) => index.set(arena.id, []));
  cards.forEach((card) => {
    const entries = Array.isArray(card.documentedUses) ? card.documentedUses : [];
    entries.forEach((entry) => {
      const fieldLabel = getDocumentedUseField(card.id, entry);
      const arenaId = getArenaIdForField(fieldLabel, labelIndex);
      if (!arenaId) return;
      const list = index.get(arenaId) || [];
      list.push({ card, entry });
      index.set(arenaId, list);
    });
  });
  return index;
}

function buildBuzzwordLabelIndex(buzzwords) {
  const index = new Map();
  buzzwords.forEach((buzzword) => {
    const nameKey = normalizeArenaKey(buzzword.name);
    if (nameKey) index.set(nameKey, buzzword.id);
    const idKey = normalizeArenaKey(String(buzzword.id || "").replace(/-/g, " "));
    if (idKey) index.set(idKey, buzzword.id);
  });
  return index;
}

function buildSessionArenaBuzzwordIndex(sessions = []) {
  const index = new Map();
  (sessions || []).forEach((session) => {
    const key = session?.sessionKey || normalizeSessionKey(session?.title || session?.id || "");
    if (!key) return;
    const arenaMap = new Map();
    const wedges = Array.isArray(session.boardWedges) ? session.boardWedges : [];
    wedges.forEach((wedge) => {
      const buzzwordLabel = (wedge?.buzzword || "").trim();
      if (!buzzwordLabel) return;
      const arenas = Array.isArray(wedge?.arenas) ? wedge.arenas : [];
      arenas.forEach((arenaName) => {
        const arenaKey = normalizeArenaKey(arenaName);
        if (!arenaKey) return;
        arenaMap.set(arenaKey, {
          buzzwordLabel,
          arenaName: arenaName || ""
        });
      });
    });
    if (arenaMap.size) index.set(key, arenaMap);
  });
  return index;
}

function buildBuzzwordDocumentedUseIndex(buzzwords, sessions, cards) {
  const buzzwordIndex = buildBuzzwordLabelIndex(buzzwords);
  const sessionArenaIndex = buildSessionArenaBuzzwordIndex(sessions);
  const index = new Map();
  buzzwords.forEach((buzzword) => index.set(buzzword.id, []));

  cards.forEach((card) => {
    const entries = Array.isArray(card.documentedUses) ? card.documentedUses : [];
    entries.forEach((entry) => {
      const sessionKey = entry?.sessionKey || normalizeSessionKey(entry?.context || "");
      if (!sessionKey) return;
      const arenaMap = sessionArenaIndex.get(sessionKey);
      if (!arenaMap) return;
      const fieldLabel = getDocumentedUseField(card.id, entry);
      const arenaKey = normalizeArenaKey(fieldLabel);
      if (!arenaKey) return;
      const mapping = arenaMap.get(arenaKey);
      if (!mapping?.buzzwordLabel) return;
      const buzzwordId = buzzwordIndex.get(normalizeArenaKey(mapping.buzzwordLabel));
      if (!buzzwordId) return;
      const list = index.get(buzzwordId) || [];
      list.push({ card, entry, arenaName: mapping.arenaName || fieldLabel || "" });
      index.set(buzzwordId, list);
    });
  });

  return index;
}

function groupArenaUsesByCard(entries) {
  const grouped = new Map();
  entries.forEach(({ card, entry }) => {
    if (!card || !entry) return;
    const item = grouped.get(card.id) || { card, uses: [] };
    item.uses.push(entry);
    grouped.set(card.id, item);
  });

  const list = Array.from(grouped.values());
  list.forEach((item) => {
    item.uses = sortDocumentedUses(item.uses);
  });
  list.sort((a, b) => {
    const aUse = a.uses[0] || {};
    const bUse = b.uses[0] || {};
    const aStamp = aUse.dateIso ? new Date(aUse.dateIso).getTime() : 0;
    const bStamp = bUse.dateIso ? new Date(bUse.dateIso).getTime() : 0;
    if (aStamp !== bStamp) return bStamp - aStamp;
    return (bUse.timestampSeconds || 0) - (aUse.timestampSeconds || 0);
  });
  return list;
}

function groupBuzzwordUsesByArena(entries) {
  const arenaGroups = new Map();
  entries.forEach((item) => {
    if (!item?.arenaName) return;
    const key = item.arenaName.trim() || "Unknown arena";
    const list = arenaGroups.get(key) || [];
    list.push(item);
    arenaGroups.set(key, list);
  });

  return Array.from(arenaGroups.entries())
    .map(([arenaName, items]) => ({
      arenaName,
      cards: groupArenaUsesByCard(items)
    }))
    .sort((a, b) => a.arenaName.localeCompare(b.arenaName));
}

function getVocabularyAuthor(entry) {
  const candidate = (entry?.authorName || entry?.author || entry?.createdBy || "").trim();
  return candidate || "Not specified";
}

function getDocumentedSessionLabel(entry) {
  return entry?.context || entry?.sessionKey || "Documented session";
}

function renderDiscursiveDetails(viewData) {
  const details = document.getElementById("db-details");
  if (!details) return;
  const selectedBuzzword = discursiveState.selectedBuzzwordId ? viewData.buzzwordById.get(discursiveState.selectedBuzzwordId) : null;
  const selectedArena = discursiveState.selectedArenaId ? viewData.arenaById.get(discursiveState.selectedArenaId) : null;

  if (!selectedBuzzword && !selectedArena) {
    details.innerHTML = `
      <div class="panel-header">
        <h3>Selected Profile</h3>
      </div>
      <p class="muted">Choose a buzzword or transition arena to open its profile and documented play evidence.</p>
    `;
    return;
  }

  const arenaUseIndex = buildArenaDocumentedUseIndex(viewData.arenas, getAllCards());
  const sessionEntries = Array.isArray(state.historicalEditions) ? state.historicalEditions : [];
  const buzzwordUseIndex = buildBuzzwordDocumentedUseIndex(viewData.buzzwords, sessionEntries, getAllCards());
  const profileKind = selectedArena ? "arena" : "buzzword";
  const profileEntry = selectedArena || selectedBuzzword;

  const relatedArenas = selectedBuzzword
    ? getDiscursiveArenaIdsForBuzzword(selectedBuzzword.id).map((id) => viewData.arenaById.get(id)).filter(Boolean)
    : [];
  const relatedBuzzwords = selectedArena
    ? (viewData.arenaIndex.get(selectedArena.id) || []).map((id) => viewData.buzzwordById.get(id)).filter(Boolean)
    : [];

  details.innerHTML = `
    <div class="panel-header db-profile-header">
      <h3>${profileKind === "arena" ? "Transition Arena" : "Buzzword"}</h3>
    </div>
    <p class="db-detail-title">${profileKind === "arena" ? profileEntry.name : formatBuzzwordLabel(profileEntry.name)}</p>
  `;

  if (selectedArena && selectedBuzzword) {
    const contextChip = document.createElement("div");
    contextChip.className = "db-profile-context";
    const chip = document.createElement("span");
    chip.className = "db-profile-chip";
    chip.textContent = `Context: ${formatBuzzwordLabel(selectedBuzzword.name)}`;
    contextChip.appendChild(chip);
    details.appendChild(contextChip);
  }

  const metaRow = document.createElement("div");
  metaRow.className = "db-profile-meta";
  const author = getVocabularyAuthor(profileEntry);
  const authorItem = document.createElement("span");
  authorItem.textContent = `Author: ${author}`;
  metaRow.appendChild(authorItem);

  if (profileKind === "arena") {
    const arenaUses = arenaUseIndex.get(selectedArena.id) || [];
    const sessions = new Set();
    arenaUses.forEach(({ entry }) => {
      const key = entry?.sessionKey || normalizeSessionKey(entry?.context || "");
      if (key) sessions.add(key);
    });
    const sessionItem = document.createElement("span");
    sessionItem.textContent = `Documented sessions: ${sessions.size}`;
    metaRow.appendChild(sessionItem);

    const useItem = document.createElement("span");
    useItem.textContent = `Documented card uses: ${arenaUses.length}`;
    metaRow.appendChild(useItem);
  } else {
    const buzzwordUses = buzzwordUseIndex.get(selectedBuzzword.id) || [];
    const sessions = new Set();
    const cards = new Set();
    buzzwordUses.forEach(({ entry, card }) => {
      const key = entry?.sessionKey || normalizeSessionKey(entry?.context || "");
      if (key) sessions.add(key);
      if (card?.id) cards.add(card.id);
    });
    const sessionItem = document.createElement("span");
    sessionItem.textContent = `Documented sessions: ${sessions.size}`;
    metaRow.appendChild(sessionItem);

    const useItem = document.createElement("span");
    useItem.textContent = `Documented card uses: ${buzzwordUses.length}`;
    metaRow.appendChild(useItem);

    const cardItem = document.createElement("span");
    cardItem.textContent = `Distinct cards: ${cards.size}`;
    metaRow.appendChild(cardItem);
  }

  details.appendChild(metaRow);

  if (profileKind === "arena") {
    const connected = document.createElement("div");
    connected.className = "db-profile-section";
    const title = document.createElement("p");
    title.className = "muted";
    title.textContent = "Connected buzzwords";
    connected.appendChild(title);

    const chipRow = document.createElement("div");
    chipRow.className = "db-profile-chips";
    if (relatedBuzzwords.length) {
      relatedBuzzwords.forEach((item) => {
        const chip = document.createElement("span");
        chip.className = "db-profile-chip";
        chip.textContent = formatBuzzwordLabel(item.name);
        chipRow.appendChild(chip);
      });
    } else {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No connected buzzwords recorded yet.";
      connected.appendChild(empty);
    }
    if (chipRow.children.length) connected.appendChild(chipRow);
    details.appendChild(connected);
  } else {
    const connected = document.createElement("div");
    connected.className = "db-profile-section";
    const title = document.createElement("p");
    title.className = "muted";
    title.textContent = "Connected transition arenas";
    connected.appendChild(title);

    const chipRow = document.createElement("div");
    chipRow.className = "db-profile-chips";
    if (relatedArenas.length) {
      relatedArenas.forEach((item) => {
        const chip = document.createElement("span");
        chip.className = "db-profile-chip";
        chip.textContent = item.name;
        chipRow.appendChild(chip);
      });
    } else {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No connected arenas recorded yet.";
      connected.appendChild(empty);
    }
    if (chipRow.children.length) connected.appendChild(chipRow);
    details.appendChild(connected);
  }

  if (profileKind === "arena") {
    const arenaUses = arenaUseIndex.get(selectedArena.id) || [];
    const grouped = groupArenaUsesByCard(arenaUses);
    const section = document.createElement("div");
    section.className = "db-profile-section";

    const title = document.createElement("p");
    title.className = "muted";
    title.textContent = "Documented card uses";
    section.appendChild(title);

    if (!grouped.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No documented card uses yet for this transition arena.";
      section.appendChild(empty);
      details.appendChild(section);
      return;
    }

    const list = document.createElement("div");
    list.className = "db-evidence-list";
    grouped.forEach((item) => {
      const card = item.card;
      const latestUse = item.uses[0] || {};
      const cardRow = document.createElement("div");
      cardRow.className = "db-evidence-card";

      const img = document.createElement("img");
      img.src = getCardImage(card);
      img.alt = card.title || "Card art";
      cardRow.appendChild(img);

      const info = document.createElement("div");
      const title = document.createElement("p");
      title.className = "db-evidence-title";
      title.textContent = card.title || "Untitled card";
      info.appendChild(title);

      const meta = document.createElement("p");
      meta.className = "db-evidence-meta";
      const metaParts = [getDocumentedSessionLabel(latestUse)];
      if (latestUse.playedBy) metaParts.push(latestUse.playedBy);
      if (latestUse.team) metaParts.push(latestUse.team);
      meta.textContent = metaParts.filter(Boolean).join(" · ");
      info.appendChild(meta);

      const badgeRow = document.createElement("div");
      badgeRow.className = "db-evidence-badges";

      const typeBadge = document.createElement("span");
      typeBadge.className = "db-evidence-type";
      typeBadge.textContent = formatTypeLabel(card.type);
      badgeRow.appendChild(typeBadge);

      if (item.uses.length > 1) {
        const countBadge = document.createElement("span");
        countBadge.className = "db-evidence-count";
        countBadge.textContent = `${item.uses.length} uses`;
        badgeRow.appendChild(countBadge);
      }

      if (latestUse.score) {
        const scoreBadge = document.createElement("span");
        scoreBadge.className = "db-evidence-score";
        scoreBadge.textContent = `Score ${latestUse.score}`;
        badgeRow.appendChild(scoreBadge);
      }

      info.appendChild(badgeRow);
      cardRow.appendChild(info);

      const action = document.createElement("button");
      action.type = "button";
      action.className = "db-evidence-action";
      action.textContent = "View card";
      action.addEventListener("click", () => openModal(card.id));
      cardRow.appendChild(action);

      list.appendChild(cardRow);
    });

    section.appendChild(list);
    details.appendChild(section);
    return;
  }

  if (profileKind === "buzzword") {
    const buzzwordUses = buzzwordUseIndex.get(selectedBuzzword.id) || [];
    const groups = groupBuzzwordUsesByArena(buzzwordUses);
    const section = document.createElement("div");
    section.className = "db-profile-section";

    const title = document.createElement("p");
    title.className = "muted";
    title.textContent = "Documented play";
    section.appendChild(title);

    if (!groups.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No documented card uses yet for this buzzword.";
      section.appendChild(empty);
      details.appendChild(section);
      return;
    }

    groups.forEach((group) => {
      const arenaBlock = document.createElement("div");
      arenaBlock.className = "db-evidence-group";

      const arenaTitle = document.createElement("p");
      arenaTitle.className = "db-evidence-group-title";
      arenaTitle.textContent = group.arenaName;
      arenaBlock.appendChild(arenaTitle);

      const list = document.createElement("div");
      list.className = "db-evidence-list";

      group.cards.forEach((item) => {
        const card = item.card;
        const latestUse = item.uses[0] || {};
        const cardRow = document.createElement("div");
        cardRow.className = "db-evidence-card";

        const img = document.createElement("img");
        img.src = getCardImage(card);
        img.alt = card.title || "Card art";
        cardRow.appendChild(img);

        const info = document.createElement("div");
        const title = document.createElement("p");
        title.className = "db-evidence-title";
        title.textContent = card.title || "Untitled card";
        info.appendChild(title);

        const meta = document.createElement("p");
        meta.className = "db-evidence-meta";
        const metaParts = [getDocumentedSessionLabel(latestUse)];
        if (latestUse.playedBy) metaParts.push(latestUse.playedBy);
        if (latestUse.team) metaParts.push(latestUse.team);
        meta.textContent = metaParts.filter(Boolean).join(" · ");
        info.appendChild(meta);

        const badgeRow = document.createElement("div");
        badgeRow.className = "db-evidence-badges";

        const typeBadge = document.createElement("span");
        typeBadge.className = "db-evidence-type";
        typeBadge.textContent = formatTypeLabel(card.type);
        badgeRow.appendChild(typeBadge);

        if (item.uses.length > 1) {
          const countBadge = document.createElement("span");
          countBadge.className = "db-evidence-count";
          countBadge.textContent = `${item.uses.length} uses`;
          badgeRow.appendChild(countBadge);
        }

        if (latestUse.score) {
          const scoreBadge = document.createElement("span");
          scoreBadge.className = "db-evidence-score";
          scoreBadge.textContent = `Score ${latestUse.score}`;
          badgeRow.appendChild(scoreBadge);
        }

        info.appendChild(badgeRow);
        cardRow.appendChild(info);

        const action = document.createElement("button");
        action.type = "button";
        action.className = "db-evidence-action";
        action.textContent = "View card";
        action.addEventListener("click", () => openModal(card.id));
        cardRow.appendChild(action);

        list.appendChild(cardRow);
      });

      arenaBlock.appendChild(list);
      section.appendChild(arenaBlock);
    });

    details.appendChild(section);
  }
}

function renderBuzzwordUnits(viewData, container) {
  const search = (discursiveState.search || "").trim().toLowerCase();
  const selectedArenaId = discursiveState.selectedArenaId;

  const filtered = viewData.buzzwords.filter((buzzword) => {
    const matchesBuzzwordFilter = discursiveState.buzzwordFilter === "all" || buzzword.id === discursiveState.buzzwordFilter;
    const arenaIds = getDiscursiveArenaIdsForBuzzword(buzzword.id);
    const matchesArenaFilter = discursiveState.arenaFilter === "all" || arenaIds.includes(discursiveState.arenaFilter);
    const textBlob = `${buzzword.name} ${arenaIds.map((id) => viewData.arenaById.get(id)?.name || "").join(" ")}`.toLowerCase();
    const matchesSearch = !search || textBlob.includes(search);
    return matchesBuzzwordFilter && matchesArenaFilter && matchesSearch;
  });

  filtered.forEach((buzzword) => {
    const arenaIds = getDiscursiveArenaIdsForBuzzword(buzzword);
    const expanded = discursiveState.expandedBuzzwords.has(buzzword.id);
    const visibleArenaIds = expanded ? arenaIds : arenaIds.slice(0, 2);
    const relatedToSelectedArena = selectedArenaId ? arenaIds.includes(selectedArenaId) : true;
    const card = document.createElement("article");
    card.className = "db-wedge-unit db-wedge-card";
    if (discursiveState.selectedBuzzwordId === buzzword.id) card.classList.add("is-selected");
    if (!relatedToSelectedArena) card.classList.add("is-dimmed");
    if (expanded) card.classList.add("is-expanded");
    card.appendChild(createVocabularySaveButton(buzzword, "buzzword", "db-save-btn"));

    const top = document.createElement("button");
    top.type = "button";
    top.className = "db-wedge-buzzword";
    top.textContent = formatBuzzwordLabel(buzzword.name);
    top.addEventListener("click", () => {
      discursiveState.selectedBuzzwordId = buzzword.id;
      if (discursiveState.expandedBuzzwords.has(buzzword.id)) {
        discursiveState.expandedBuzzwords.delete(buzzword.id);
      } else {
        discursiveState.expandedBuzzwords.add(buzzword.id);
      }
      renderDiscursiveBattleground();
    });

    const rows = document.createElement("div");
    rows.className = "db-wedge-rows";
    for (let i = 0; i < visibleArenaIds.length; i += 2) {
      const row = document.createElement("div");
      row.className = "db-wedge-row";

      const leftArena = viewData.arenaById.get(visibleArenaIds[i]);
      const rightArena = viewData.arenaById.get(visibleArenaIds[i + 1]);

      const buildTile = (arena) => {
        if (!arena) {
          const empty = document.createElement("div");
          empty.className = "db-wedge-tile db-wedge-tile-empty";
          empty.setAttribute("aria-hidden", "true");
          return empty;
        }
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "db-wedge-tile";
        tile.textContent = arena.name;
        if (discursiveState.selectedArenaId === arena.id) tile.classList.add("is-selected");
        tile.addEventListener("click", () => {
          discursiveState.selectedArenaId = arena.id;
          renderDiscursiveBattleground();
        });
        return tile;
      };

      row.appendChild(buildTile(leftArena));
      row.appendChild(buildTile(rightArena));
      rows.appendChild(row);
    }

    if (!expanded && arenaIds.length > 2) {
      const more = document.createElement("button");
      more.type = "button";
      more.className = "db-wedge-more";
      more.textContent = `+${arenaIds.length - 2} more`;
      more.addEventListener("click", () => {
        discursiveState.expandedBuzzwords.add(buzzword.id);
        discursiveState.selectedBuzzwordId = buzzword.id;
        renderDiscursiveBattleground();
      });
      rows.appendChild(more);
    }

    card.appendChild(top);
    card.appendChild(rows);
    container.appendChild(card);
  });
}

function renderArenaUnits(viewData, container) {
  const search = (discursiveState.search || "").trim().toLowerCase();
  const selectedBuzzwordId = discursiveState.selectedBuzzwordId;

  const filtered = viewData.arenas.filter((arena) => {
    const relatedBuzzwordIds = viewData.arenaIndex.get(arena.id) || [];
    const matchesArenaFilter = discursiveState.arenaFilter === "all" || arena.id === discursiveState.arenaFilter;
    const matchesBuzzwordFilter = discursiveState.buzzwordFilter === "all" || relatedBuzzwordIds.includes(discursiveState.buzzwordFilter);
    const textBlob = `${arena.name} ${relatedBuzzwordIds.map((id) => viewData.buzzwordById.get(id)?.name || "").join(" ")}`.toLowerCase();
    const matchesSearch = !search || textBlob.includes(search);
    return matchesArenaFilter && matchesBuzzwordFilter && matchesSearch;
  });

  filtered.forEach((arena) => {
    const relatedBuzzwordIds = viewData.arenaIndex.get(arena.id) || [];
    const relatedToSelectedBuzzword = selectedBuzzwordId ? relatedBuzzwordIds.includes(selectedBuzzwordId) : true;
    const card = document.createElement("article");
    card.className = "db-arena-unit";
    if (discursiveState.selectedArenaId === arena.id) card.classList.add("is-selected");
    if (!relatedToSelectedBuzzword) card.classList.add("is-dimmed");
    card.appendChild(createVocabularySaveButton(arena, "transition_arena", "db-save-btn"));

    const head = document.createElement("button");
    head.type = "button";
    head.className = "db-arena-head";
    head.textContent = arena.name;
    head.addEventListener("click", () => {
      discursiveState.selectedArenaId = arena.id;
      renderDiscursiveBattleground();
    });

    const buzzwordList = document.createElement("div");
    buzzwordList.className = "db-arena-buzzwords";

    relatedBuzzwordIds.forEach((buzzwordId) => {
      const buzzword = viewData.buzzwordById.get(buzzwordId);
      if (!buzzword) return;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "db-buzzword-chip";
      chip.textContent = formatBuzzwordLabel(buzzword.name);
      if (discursiveState.selectedBuzzwordId === buzzwordId) chip.classList.add("is-selected");
      chip.addEventListener("click", () => {
        discursiveState.selectedBuzzwordId = buzzwordId;
        renderDiscursiveBattleground();
      });
      buzzwordList.appendChild(chip);
    });

    card.appendChild(head);
    card.appendChild(buzzwordList);
    container.appendChild(card);
  });
}

function renderDiscursiveBattleground() {
  const container = document.getElementById("db-main");
  if (!container) return;

  const viewData = getDiscursiveViewData();
  ensureDiscursiveFiltersLoaded(viewData);
  container.innerHTML = "";
  container.className = `db-main mode-${discursiveState.mode}`;

  if (discursiveState.mode === "arena") {
    renderArenaUnits(viewData, container);
  } else {
    renderBuzzwordUnits(viewData, container);
  }

  if (!container.children.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No relationships match the current filter.";
    container.appendChild(empty);
  }

  renderDiscursiveDetails(viewData);
}

function renderDaoBudget() {
  const remaining = state.dao.voteBudget;
  if (daoVoteRemaining) daoVoteRemaining.textContent = `You have ${remaining} votes to distribute.`;
  if (daoPlayerRemaining) daoPlayerRemaining.textContent = `You have ${remaining} votes to distribute.`;
  if (daoSupportRemaining) daoSupportRemaining.textContent = `Support credits remaining: ${state.dao.supportBudget}`;
}

function renderDaoVotesList(container, items, type) {
  if (!container) return;
  container.innerHTML = "";
  const total = items.reduce((sum, item) => sum + (item.votes || 0), 0) || 1;

  items
    .slice()
    .sort((a, b) => b.votes - a.votes || a.title.localeCompare(b.title))
    .forEach((item) => {
      const card = document.createElement("div");
      card.className = "dao-card";

      const title = document.createElement("h4");
      title.textContent = item.title;

      const desc = document.createElement("p");
      desc.className = "dao-meta";
      desc.textContent = item.description || "";

      const count = document.createElement("p");
      count.className = "dao-badge";
      count.textContent = `${item.votes} votes`;

      const bar = document.createElement("div");
      bar.className = "dao-bar";
      const fill = document.createElement("div");
      fill.className = "dao-bar-fill";
      fill.style.width = `${Math.min(100, (item.votes / total) * 100)}%`;
      bar.appendChild(fill);

      const actions = document.createElement("div");
      actions.className = "dao-actions";
      const btn = document.createElement("button");
      btn.className = "dao-vote-btn";
      btn.textContent = "+1 vote";
      btn.dataset.daoType = type;
      btn.dataset.daoId = item.id;
      btn.dataset.daoAmount = "1";
      btn.disabled = state.dao.voteBudget <= 0;
      actions.appendChild(btn);

      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(count);
      card.appendChild(bar);
      card.appendChild(actions);
      container.appendChild(card);
    });
}

function renderDaoPlayerSummary() {
  if (!daoPlayerSummary) return;
  daoPlayerSummary.innerHTML = "";

  const players = state.dao.players
    .map(hydrateDaoPlayer)
    .filter((player) => player.status !== "pending_confirmation");

  if (!players.length) {
    const empty = document.createElement("div");
    empty.className = "dao-card";
    const emptyText = document.createElement("p");
    emptyText.className = "dao-meta";
    emptyText.textContent = "No confirmed players available.";
    empty.appendChild(emptyText);
    daoPlayerSummary.appendChild(empty);
    return;
  }

  const statusAssigned = players
    .filter((player) => getPlayerDominantTeam(player) === "statusQuo")
    .sort(
      (a, b) =>
        getPlayerTeamVotes(b).statusQuo - getPlayerTeamVotes(a).statusQuo ||
        getPlayerTotalSupport(b) - getPlayerTotalSupport(a) ||
        a.name.localeCompare(b.name)
    )
    .slice(0, 3);

  const radicalAssigned = players
    .filter((player) => getPlayerDominantTeam(player) === "radical")
    .sort(
      (a, b) =>
        getPlayerTeamVotes(b).radical - getPlayerTeamVotes(a).radical ||
        getPlayerTotalSupport(b) - getPlayerTotalSupport(a) ||
        a.name.localeCompare(b.name)
    )
    .slice(0, 3);

  const hasManualAssignments = players.some((player) => {
    const seeded = seedTeamVotesFromPreference(player);
    const current = getPlayerTeamVotes(player);
    return seeded.statusQuo !== current.statusQuo || seeded.radical !== current.radical;
  });

  const hasBalancedAssignments = hasManualAssignments && statusAssigned.length > 0 && radicalAssigned.length > 0;

  let statusPlayers = statusAssigned;
  let radicalPlayers = radicalAssigned;

  if (!hasBalancedAssignments) {
    const topPlayers = players
      .slice()
      .sort((a, b) => getPlayerTotalSupport(b) - getPlayerTotalSupport(a) || a.name.localeCompare(b.name))
      .slice(0, 6);

    const shuffled = getSeededShuffle(topPlayers, DAO_PLAYER_SUMMARY_SEED);
    statusPlayers = shuffled.slice(0, Math.min(3, shuffled.length));
    radicalPlayers = shuffled.slice(3, Math.min(6, shuffled.length));

    if (!radicalPlayers.length && shuffled.length > 0) {
      const midpoint = Math.ceil(shuffled.length / 2);
      statusPlayers = shuffled.slice(0, midpoint);
      radicalPlayers = shuffled.slice(midpoint);
    }
  }

  const renderColumn = (title, entries, teamKey) => {
    const column = document.createElement("div");
    column.className = "dao-summary-column";

    const header = document.createElement("div");
    header.className = "dao-summary-header";
    const heading = document.createElement("h4");
    heading.textContent = title;
    const meta = document.createElement("p");
    meta.className = "dao-meta";
    meta.textContent = entries.length ? `${entries.length} players ranked` : "No players ranked yet";
    header.appendChild(heading);
    header.appendChild(meta);
    column.appendChild(header);

    if (!entries.length) {
      const empty = document.createElement("div");
      empty.className = "dao-card";
      const emptyText = document.createElement("p");
      emptyText.className = "dao-meta";
      emptyText.textContent = "No votes cast yet.";
      empty.appendChild(emptyText);
      column.appendChild(empty);
      return column;
    }

    const list = document.createElement("div");
    list.className = "dao-summary-player-list";
    entries.forEach((player) => {
      list.appendChild(createDaoPlayerSummaryCard(player, teamKey));
    });
    column.appendChild(list);
    return column;
  };

  daoPlayerSummary.appendChild(renderColumn("Status Quo Team", statusPlayers, "statusQuo"));

  const vsDivider = document.createElement("div");
  vsDivider.className = "dao-summary-vs";
  vsDivider.textContent = "vs";
  daoPlayerSummary.appendChild(vsDivider);

  daoPlayerSummary.appendChild(renderColumn("Radical Alternatives Team", radicalPlayers, "radical"));
}

function createDaoPlayerSummaryCard(player, teamKey) {
  const card = document.createElement("div");
  card.className = "dao-card";

  const header = document.createElement("div");
  header.className = "dao-player";

  const avatar = document.createElement("div");
  avatar.className = "dao-avatar";
  avatar.textContent = getPlayerInitials(player);

  const info = document.createElement("div");
  const name = document.createElement("h4");
  name.textContent = player.name;
  const meta = document.createElement("p");
  meta.className = "dao-meta";
  meta.textContent = `Support (demo) ${getPlayerTotalSupport(player)} total`;
  info.appendChild(name);
  info.appendChild(meta);

  header.appendChild(avatar);
  header.appendChild(info);

  const tags = document.createElement("div");
  tags.className = "dao-player-tags";
  getPlayerRoleTags(player).forEach((tag) => {
    const chip = document.createElement("span");
    chip.className = "dao-tag";
    chip.textContent = tag;
    tags.appendChild(chip);
  });

  const teamVotes = getPlayerTeamVotes(player);
  const votesRow = document.createElement("p");
  votesRow.className = "dao-meta";
  votesRow.textContent = `Support ${player.votes} · Status Quo ${teamVotes.statusQuo} · Radical ${teamVotes.radical}`;

  card.appendChild(header);
  if (tags.childElementCount) card.appendChild(tags);
  card.appendChild(votesRow);
  return card;
}

function renderDaoPlayers() {
  if (!daoPlayerList) return;
  daoPlayerList.innerHTML = "";
  const remaining = state.dao.voteBudget;
  state.dao.players
    .slice()
    .map(hydrateDaoPlayer)
    .filter((player) => player.status !== "pending_confirmation")
    .sort((a, b) => getPlayerTotalSupport(b) - getPlayerTotalSupport(a) || a.name.localeCompare(b.name))
    .forEach((player) => {
      const teamVotes = getPlayerTeamVotes(player);
      const dominantTeam = getPlayerDominantTeam(player);
      const canVote = player.votable !== false;
      const canAssign = player.assignable !== false;

      const card = document.createElement("div");
      card.className = "dao-card";

      const header = document.createElement("div");
      header.className = "dao-player";

      const avatar = document.createElement("div");
      avatar.className = "dao-avatar";
      avatar.textContent = getPlayerInitials(player);

      const info = document.createElement("div");
      const name = document.createElement("h4");
      name.textContent = player.name;
      const meta = document.createElement("p");
      meta.className = "dao-meta";
      meta.textContent = `Support (demo) ${getPlayerTotalSupport(player)} · ${formatTeamLabel(dominantTeam)}`;
      const bio = document.createElement("p");
      bio.className = "dao-meta";
      bio.textContent = getPlayerBio(player);
      info.appendChild(name);
      info.appendChild(meta);
      if (bio.textContent) info.appendChild(bio);

      header.appendChild(avatar);
      header.appendChild(info);

      const tags = document.createElement("div");
      tags.className = "dao-player-tags";
      getPlayerRoleTags(player).forEach((tag) => {
        const chip = document.createElement("span");
        chip.className = "dao-tag";
        chip.textContent = tag;
        tags.appendChild(chip);
      });

      const teamMeta = document.createElement("p");
      teamMeta.className = "dao-meta";
      teamMeta.textContent = `Support (demo) ${player.votes} · Status Quo ${teamVotes.statusQuo} · Radical ${teamVotes.radical}`;

      const teamPreference = document.createElement("p");
      teamPreference.className = "dao-meta";
      teamPreference.textContent = `Preference: ${getPlayerPreference(player)}`;

      const actions = document.createElement("div");
      actions.className = "dao-actions";
      [1, 3, 5].forEach((amount) => {
        const btn = document.createElement("button");
        btn.className = "dao-vote-btn";
        btn.textContent = `+${amount}`;
        btn.dataset.daoType = "player";
        btn.dataset.daoId = player.id;
        btn.dataset.daoAmount = String(amount);
        btn.disabled = remaining < amount || !canVote;
        actions.appendChild(btn);
      });

      const teamActions = document.createElement("div");
      teamActions.className = "dao-team-actions";
      const statusBtn = document.createElement("button");
      statusBtn.className = "dao-vote-btn dao-team-btn";
      statusBtn.textContent = "Assign to Status Quo";
      statusBtn.dataset.daoTeam = "statusQuo";
      statusBtn.dataset.daoId = player.id;
      statusBtn.disabled = remaining <= 0 || !canAssign;

      const radicalBtn = document.createElement("button");
      radicalBtn.className = "dao-vote-btn dao-team-btn";
      radicalBtn.textContent = "Assign to Radical Alternatives";
      radicalBtn.dataset.daoTeam = "radical";
      radicalBtn.dataset.daoId = player.id;
      radicalBtn.disabled = remaining <= 0 || !canAssign;

      teamActions.appendChild(statusBtn);
      teamActions.appendChild(radicalBtn);

      card.appendChild(header);
      if (tags.childElementCount) card.appendChild(tags);
      card.appendChild(teamMeta);
      card.appendChild(teamPreference);
      card.appendChild(actions);
      card.appendChild(teamActions);
      daoPlayerList.appendChild(card);
    });
}

function renderDaoPendingPlayers() {
  if (!daoPendingList) return;
  daoPendingList.innerHTML = "";

  const pending = state.dao.pendingPlayers || [];
  if (!pending.length) {
    const empty = document.createElement("div");
    empty.className = "dao-card pending";
    const emptyText = document.createElement("p");
    emptyText.className = "dao-meta";
    emptyText.textContent = "No community nominations yet.";
    empty.appendChild(emptyText);
    daoPendingList.appendChild(empty);
    return;
  }

  pending.forEach((player) => {
    const card = document.createElement("div");
    card.className = "dao-card pending";

    const header = document.createElement("div");
    header.className = "dao-player";

    const avatar = document.createElement("div");
    avatar.className = "dao-avatar";
    avatar.textContent = getPlayerInitials(player);

    const info = document.createElement("div");
    const name = document.createElement("h4");
    name.textContent = player.name || "Pending nominee";
    const badge = document.createElement("span");
    badge.className = "dao-badge pending";
    badge.textContent = "Pending confirmation";
    const note = document.createElement("p");
    note.className = "dao-meta";
    note.textContent = "Community nomination";
    info.appendChild(name);
    info.appendChild(badge);
    info.appendChild(note);

    header.appendChild(avatar);
    header.appendChild(info);

    card.appendChild(header);
    daoPendingList.appendChild(card);
  });
}

function renderDaoTreasury() {
  if (!daoTreasuryStats) return;
  daoTreasuryStats.innerHTML = "";
  const stats = [
    { label: "Total Game Commons Pool", value: formatCurrency(state.dao.treasury.total) },
    { label: "Available this month", value: formatCurrency(state.dao.treasury.available) },
    { label: "Pending patronage releases", value: `${state.dao.treasury.pendingReleases}` }
  ];

  stats.forEach((item) => {
    const stat = document.createElement("div");
    stat.className = "dao-stat";
    const label = document.createElement("p");
    label.className = "label";
    label.textContent = item.label;
    const value = document.createElement("p");
    value.className = "value";
    value.textContent = item.value;
    stat.appendChild(label);
    stat.appendChild(value);
    daoTreasuryStats.appendChild(stat);
  });
}

function renderDaoProposals() {
  if (!daoProposalList) return;
  daoProposalList.innerHTML = "";
  state.dao.proposals
    .slice()
    .sort((a, b) => (b.raised || 0) - (a.raised || 0) || a.title.localeCompare(b.title))
    .forEach((proposal) => {
      const isThreshold = proposal.fundingMode === "threshold";
      const target = Number(proposal.target) || Number(proposal.minimumRequired) || 0;
      const raised = Number(proposal.raised) || 0;
      const minimumRequired = isThreshold ? Number(proposal.minimumRequired) || target : null;
      const remainingToUnlock = isThreshold ? Math.max(0, (minimumRequired || 0) - raised) : 0;
      const progress = target > 0 ? Math.min(100, (raised / target) * 100) : 0;

      const card = document.createElement("div");
      card.className = "dao-card";

      const mode = document.createElement("span");
      mode.className = `dao-mode-pill ${isThreshold ? "threshold" : "flexible"}`;
      mode.textContent = isThreshold ? "Threshold funding" : "Flexible monthly support";

      const title = document.createElement("h4");
      title.textContent = proposal.title;

      const meta = document.createElement("p");
      meta.className = "dao-meta";
      meta.textContent = isThreshold
        ? `${formatCurrency(raised)} raised · ${formatCurrency(minimumRequired || target)} minimum to unlock`
        : `${formatCurrency(raised)} raised this month · ${formatCurrency(target)} monthly reference`;

      const desc = document.createElement("p");
      desc.className = "dao-meta";
      desc.textContent = proposal.description;

      const helper = document.createElement("p");
      helper.className = "dao-helper";
      helper.textContent = proposal.helperText || (isThreshold
        ? `Needs at least ${formatCurrency(minimumRequired || target)} to unlock. Unmet support rolls into next month.`
        : "Any amount raised this month will be allocated directly.");

      const progressMeta = document.createElement("p");
      progressMeta.className = "dao-progress-meta";
      progressMeta.textContent = isThreshold
        ? `${proposal.supporterCount || 0} supporters · ${remainingToUnlock > 0 ? `${formatCurrency(remainingToUnlock)} still needed to unlock` : "Threshold reached"}`
        : `${proposal.supporterCount || 0} supporters · direct monthly allocation`;

      const bar = document.createElement("div");
      bar.className = "dao-bar";
      const fill = document.createElement("div");
      fill.className = "dao-bar-fill";
      fill.style.width = `${progress}%`;
      bar.appendChild(fill);

      if (isThreshold) {
        const rollover = document.createElement("p");
        rollover.className = "dao-rollover";
        if ((proposal.carryOverAmount || 0) > 0) {
          rollover.textContent = `Carry-over from last month: ${formatCurrency(proposal.carryOverAmount)} · ${proposal.monthStatus === "carried_over" ? "Second month in pool" : "In pool"}`;
        } else {
          rollover.textContent = `New this month · ${remainingToUnlock > 0 ? `Still needs ${formatCurrency(remainingToUnlock)} to unlock` : "Ready to proceed"}`;
        }
        card.appendChild(rollover);
      }

      const actions = document.createElement("div");
      actions.className = "dao-actions";
      const cost = 2 * (proposal.userVotes || 0) + 1;
      const btn = document.createElement("button");
      btn.className = "dao-vote-btn";
      btn.textContent = `Allocate +${cost}`;
      btn.dataset.daoProposalId = proposal.id;
      btn.disabled = state.dao.supportBudget < cost;
      const hint = document.createElement("span");
      hint.className = "dao-support-cost";
      hint.textContent = `Quadratic cost rises with repeated support.`;
      actions.appendChild(btn);
      actions.appendChild(hint);

      card.appendChild(mode);
      card.appendChild(title);
      card.appendChild(meta);
      card.appendChild(desc);
      card.appendChild(helper);
      card.appendChild(progressMeta);
      card.appendChild(bar);
      card.appendChild(actions);
      daoProposalList.appendChild(card);
    });
}

function renderDaoLastMonth() {
  if (!daoLastMonthList) return;
  daoLastMonthList.innerHTML = "";

  (state.dao.fundedLastMonth || []).forEach((item) => {
    const card = document.createElement("article");
    card.className = "dao-card dao-outcome-card";

    const title = document.createElement("h4");
    title.textContent = item.title;

    const amount = document.createElement("p");
    amount.className = "dao-meta";
    amount.textContent = `${formatCurrency(item.amountFunded)} funded`;

    const status = document.createElement("p");
    status.className = "dao-badge";
    status.textContent = item.allocationStatus;

    const note = document.createElement("p");
    note.className = "dao-meta";
    note.textContent = item.outcomeNote;

    card.appendChild(title);
    card.appendChild(amount);
    card.appendChild(status);
    card.appendChild(note);
    daoLastMonthList.appendChild(card);
  });
}

function renderDaoActivity() {
  if (!daoActivityList) return;
  daoActivityList.innerHTML = "";
  (state.dao.activity || []).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    daoActivityList.appendChild(li);
  });
}

function renderDaoNominations() {
  if (!daoNominationList) return;
  daoNominationList.innerHTML = "";
  if (!state.dao.nominations.length) {
    const li = document.createElement("li");
    li.className = "dao-meta";
    li.textContent = "No local nominations yet.";
    daoNominationList.appendChild(li);
    return;
  }

  state.dao.nominations.forEach((nom) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${nom.name}</strong> · ${nom.team} — ${nom.reason || "No reason provided"}`;
    daoNominationList.appendChild(li);
  });
}

function renderDao() {
  renderDaoBudget();
  renderDaoVotesList(daoThemeList, state.dao.themes, "theme");
  renderDaoPlayerSummary();
  renderDaoPlayers();
  renderDaoPendingPlayers();
  renderDaoActivity();
  renderDaoTreasury();
  renderDaoProposals();
  renderDaoLastMonth();
  renderDaoNominations();
}

function applyDaoVote(type, id, amount = 1) {
  if (state.dao.voteBudget < amount) return;
  const key = DAO_COLLECTION_MAP[type];
  if (!key || !state.dao[key]) return;
  const target = state.dao[key].find((item) => item.id === id);
  if (!target) return;
  target.votes = (target.votes || 0) + amount;
  state.dao.voteBudget -= amount;
  renderDao();
}

function applyDaoTeamVote(playerId, teamKey) {
  if (!playerId || !teamKey || state.dao.voteBudget <= 0) return;
  if (teamKey !== "statusQuo" && teamKey !== "radical") return;
  const player = state.dao.players.find((item) => item.id === playerId);
  if (!player) return;
  const teamVotes = getPlayerTeamVotes(player);
  teamVotes[teamKey] = (teamVotes[teamKey] || 0) + 1;
  player.teamVotes = teamVotes;
  state.dao.voteBudget -= 1;
  renderDao();
}

function handleDaoVoteClick(event) {
  const btn = event.target.closest(".dao-vote-btn");
  if (!btn) return;

  if (btn.dataset.daoProposalId) {
    handleDaoProposalSupport(btn.dataset.daoProposalId);
    return;
  }

  if (btn.dataset.daoTeam) {
    applyDaoTeamVote(btn.dataset.daoId, btn.dataset.daoTeam);
    return;
  }

  const type = btn.dataset.daoType;
  const id = btn.dataset.daoId;
  const amount = Number(btn.dataset.daoAmount) || 1;
  applyDaoVote(type, id, amount);
}

function handleDaoProposalSupport(proposalId) {
  const proposal = state.dao.proposals.find((p) => p.id === proposalId);
  if (!proposal) return;
  const cost = 2 * (proposal.userVotes || 0) + 1;
  if (state.dao.supportBudget < cost) return;
  proposal.userVotes = (proposal.userVotes || 0) + 1;
  proposal.raised = (proposal.raised || 0) + cost;
  proposal.supporterCount = (proposal.supporterCount || 0) + 1;
  state.dao.supportBudget -= cost;
  renderDao();
}

function handleDaoNominationSubmit(event) {
  event.preventDefault();
  if (!daoNominationForm) return;
  const name = (document.getElementById("dao-nom-name")?.value || "").trim();
  const reason = (document.getElementById("dao-nom-reason")?.value || "").trim();
  const team = document.getElementById("dao-nom-team")?.value || "either";

  if (!name) {
    if (daoNominationError) daoNominationError.textContent = "Name is required.";
    if (daoNominationStatus) daoNominationStatus.textContent = "";
    return;
  }

  const entry = { id: `nom-${Date.now()}`, name, reason, team };
  state.dao.nominations = [entry, ...state.dao.nominations];
  if (daoNominationStatus) daoNominationStatus.textContent = "Nomination saved locally.";
  if (daoNominationError) daoNominationError.textContent = "";
  daoNominationForm.reset();
  renderDaoNominations();
}

function setDaoTab(tabId) {
  daoTabs.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.tab === tabId);
  });
  daoPanels.forEach((panel) => {
    const isActive = panel.id === `dao-panel-${tabId}`;
    panel.classList.toggle("active", isActive);
    panel.setAttribute("aria-hidden", isActive ? "false" : "true");
  });
}

function getEditionGalleryEntries() {
  const platform = (state.editions || [])
    .map((edition) => normalizeEditionRecord(edition))
    .filter((edition) => edition.visibility === "commons")
    .map((edition) => ({
      ...edition,
      title: edition.name || "Untitled Edition",
      editionKind: "platform"
    }));

  const historical = (state.historicalEditions || []).map((entry) => ({
    ...entry,
    title: entry.title || entry.name || "Untitled Documented Session",
    editionKind: "historical"
  }));

  const all = [...platform, ...historical];
  return all.sort((a, b) => {
    const aDate = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const bDate = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return bDate - aDate;
  });
}

function createImageTile(url, label) {
  const tile = document.createElement("div");
  tile.className = "documented-media-tile";
  if (url) {
    const img = document.createElement("img");
    img.src = url;
    img.alt = label || "";
    img.className = "documented-media-img";
    tile.appendChild(img);
  } else {
    const text = document.createElement("span");
    text.className = "documented-media-fallback";
    text.textContent = label;
    tile.appendChild(text);
  }
  return tile;
}

function renderDocumentedSessionMedia(container, entry, fallbackText) {
  if (!container) return;
  container.innerHTML = "";
  const hasBoard = Boolean(entry.boardImage);
  const hasEvent = Boolean(entry.eventImage);
  if (!hasBoard && !hasEvent) {
    const placeholder = createImageTile("", fallbackText || entry.description || "Documentation pending.");
    container.appendChild(placeholder);
    return;
  }

  const stack = document.createElement("div");
  stack.className = "documented-media-stack";
  if (hasBoard) stack.appendChild(createImageTile(entry.boardImage, "Board image"));
  if (hasEvent) stack.appendChild(createImageTile(entry.eventImage, "Event image"));
  container.appendChild(stack);
}

function renderDocumentedSessionStats(container, entry) {
  if (!container) return;
  container.innerHTML = "";

  const addSection = (title, bodyEl) => {
    const section = document.createElement("div");
    const heading = document.createElement("p");
    heading.className = "muted";
    heading.textContent = title;
    section.appendChild(heading);
    section.appendChild(bodyEl);
    container.appendChild(section);
  };

  const summaryLines = [];
  if (entry.date) summaryLines.push(`Played ${entry.date}`);
  if (entry.boardSize) summaryLines.push(`Board size: ${entry.boardSize} wedges`);
  if (entry.cardsUsed?.length) summaryLines.push(`Cards referenced: ${entry.cardsUsed.length}`);
  if (entry.documentedUseCount) summaryLines.push(`Documented moves: ${entry.documentedUseCount}`);
  if (summaryLines.length) {
    const summary = document.createElement("p");
    summary.textContent = summaryLines.join(" · ");
    addSection("Session summary", summary);
  }

  if (Array.isArray(entry.boardWedges) && entry.boardWedges.length) {
    const list = document.createElement("ul");
    entry.boardWedges.forEach((wedge) => {
      const label = [wedge.buzzword, ...(wedge.arenas || [])].filter(Boolean).join(" · ");
      if (!label) return;
      const li = document.createElement("li");
      li.textContent = label;
      list.appendChild(li);
    });
    if (list.childElementCount) addSection("Board structure", list);
  }

  if (Array.isArray(entry.participantTeams) && entry.participantTeams.length) {
    const list = document.createElement("ul");
    entry.participantTeams.forEach((team) => {
      if (!team?.name) return;
      const li = document.createElement("li");
      const players = Array.isArray(team.players) && team.players.length
        ? `: ${team.players.join(", ")}`
        : "";
      li.textContent = `${team.name}${players}`;
      list.appendChild(li);
    });
    if (list.childElementCount) addSection("Teams and players", list);
  }

  const pankeKey = normalizeSessionKey("Panke Gallery - Berlin, 28.10.2023");
  const allowTranscript = entry.transcript && entry.sessionKey !== pankeKey;
  if (entry.links?.eventUrl || entry.links?.extrasUrl || allowTranscript) {
    const list = document.createElement("ul");
    if (entry.links?.eventUrl) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = entry.links.eventUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Event page";
      li.appendChild(link);
      list.appendChild(li);
    }
    if (entry.links?.extrasUrl) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = entry.links.extrasUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Documentation";
      li.appendChild(link);
      list.appendChild(li);
    }
    if (allowTranscript) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = entry.transcript;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Transcript";
      li.appendChild(link);
      list.appendChild(li);
    }
    if (list.childElementCount) addSection("Links", list);
  }

  const contributorIds = getSessionCardIdsByType(entry);
  const contributorNames = new Set();
  Object.values(contributorIds).forEach((ids) => {
    (ids || []).forEach((id) => {
      const card = cardsById.get(id);
      if (!card) return;
      const name = (card.author || "").trim();
      if (name) contributorNames.add(name);
    });
  });

  if (contributorNames.size) {
    const list = document.createElement("ul");
    Array.from(contributorNames)
      .sort((a, b) => a.localeCompare(b))
      .forEach((name) => {
        const li = document.createElement("li");
        li.textContent = name;
        list.appendChild(li);
      });
    if (list.childElementCount) addSection("Prompt card contributors", list);
  }
}

function createEditionGalleryCard(entry) {
  const isHistorical = entry.editionKind === "historical";
  const el = document.createElement("article");
  el.className = `deck-artifact edition-artifact ${isHistorical ? "historical" : "platform"}`;
  el.addEventListener("click", () => openEditionDetail(entry));

  const preview = document.createElement("div");
  preview.className = "deck-artifact-preview edition-preview";

  if (isHistorical) {
    renderDocumentedSessionMedia(preview, entry, "Documentation pending.");
  } else {
    const board = findBoardById(entry.boardId);
    const challengeDeck = findDeckById(entry.challengeDeckId);
    const interventionDeck = findDeckById(entry.interventionDeckId);

    if (board) {
      preview.appendChild(createBoardArtifactPreview(board));
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "deck-mosaic-placeholder";
      placeholder.textContent = "Select a board to preview";
      preview.appendChild(placeholder);
    }

    const miniCards = document.createElement("div");
    miniCards.className = "edition-mini-cards";

    const appendMiniCards = (deck, variant) => {
      if (!deck || !deck.cardIds) return;
      deck.cardIds
        .map((id) => cardsById.get(id))
        .filter(Boolean)
        .slice(0, 2)
        .forEach((card) => {
          const holder = document.createElement("div");
          holder.className = `edition-mini-card mini-${variant}`;
          const img = document.createElement("img");
          img.src = getCardImage(card);
          img.alt = card.title || card.id;
          holder.appendChild(img);
          miniCards.appendChild(holder);
        });
    };

    appendMiniCards(challengeDeck, "challenge");
    appendMiniCards(interventionDeck, "intervention");

    if (miniCards.childElementCount) {
      preview.appendChild(miniCards);
    }
  }

  const body = document.createElement("div");
  body.className = "deck-artifact-body";

  const badge = document.createElement("span");
  badge.className = "badge edition";
  badge.textContent = isHistorical ? "DOCUMENTED SESSION" : "SHARED EDITION";

  const name = document.createElement("h3");
  name.className = "deck-artifact-title";
  name.textContent = entry.title || "Untitled Edition";

  const meta = document.createElement("p");
  meta.className = "edition-gallery-meta";
  if (isHistorical) {
    meta.textContent = [entry.date, entry.location].filter(Boolean).join(" · ") || "Documented session";
  } else {
    const board = findBoardById(entry.boardId);
    const challengeDeck = findDeckById(entry.challengeDeckId);
    const interventionDeck = findDeckById(entry.interventionDeckId);
    const wildcardDeck = findDeckById(entry.wildcardDeckId);
    const parts = [];
    if (board) parts.push(`${board.size} wedges`);
    if (challengeDeck) parts.push(`Challenge ${challengeDeck.cardIds?.length || 0}`);
    if (interventionDeck) parts.push(`Intervention ${interventionDeck.cardIds?.length || 0}`);
    if (wildcardDeck) parts.push(`Wildcard ${wildcardDeck.cardIds?.length || 0}`);
    meta.textContent = parts.length ? parts.join(" · ") : "Incomplete edition";
  }

  const updated = document.createElement("p");
  updated.className = "deck-artifact-meta muted";
  const timestamp = entry.updatedAt || entry.createdAt;
  updated.textContent = timestamp ? `Updated ${new Date(timestamp).toLocaleDateString()}` : "Not saved yet";

  const footer = document.createElement("div");
  footer.className = "deck-artifact-footer";

  const detailBtn = document.createElement("button");
  detailBtn.textContent = "Details";
  detailBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    openEditionDetail(entry);
  });
  footer.appendChild(detailBtn);

  if (!isHistorical) {
    const openBtn = document.createElement("button");
    openBtn.textContent = "Open";
    openBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setActiveEdition(entry);
      setActiveSection("edition");
    });
    footer.appendChild(openBtn);
  }

  body.appendChild(badge);
  body.appendChild(name);
  body.appendChild(meta);
  body.appendChild(updated);

  el.appendChild(preview);
  el.appendChild(body);
  el.appendChild(footer);

  return el;
}

function renderEditionGallery() {
  if (!editionGalleryGrid) return;
  editionGalleryGrid.innerHTML = "";

  const filter = state.editionGalleryFilter || "all";
  const entries = getEditionGalleryEntries().filter((entry) => filter === "all" || entry.editionKind === filter);

  if (!entries.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const emptyText = filter === "platform"
      ? "No shared editions yet."
      : filter === "historical"
        ? "No documented sessions yet."
        : "No shared editions or documented sessions yet.";
    empty.textContent = emptyText;
    editionGalleryGrid.appendChild(empty);
    return;
  }

  entries.forEach((entry) => editionGalleryGrid.appendChild(createEditionGalleryCard(entry)));
}

function renderDetailImage(slotEl, url, fallback) {
  if (!slotEl) return;
  slotEl.style.backgroundImage = url ? `url('${url}')` : "none";
  slotEl.style.backgroundSize = url ? "cover" : "";
  slotEl.style.backgroundPosition = url ? "center" : "";
  slotEl.textContent = url ? "" : fallback;
}

function renderEditionDetailStats(container, lines = []) {
  if (!container) return;
  container.innerHTML = "";
  lines.forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    container.appendChild(p);
  });
}

function openEditionDetail(entry) {
  if (!editionDetailModal) return;
  activeEditionDetail = entry;

  const isHistorical = entry.editionKind === "historical";
  if (editionDetailKind) editionDetailKind.textContent = isHistorical ? "Documented session" : "Shared edition";
  if (editionDetailTitle) editionDetailTitle.textContent = entry.title || "Untitled Edition";
  if (editionDetailDescription) editionDetailDescription.textContent = entry.description || "No description provided.";

  if (editionDetailContextBlock && editionDetailContext) {
    const contextText = isHistorical
      ? [entry.date, entry.location].filter(Boolean).join(" · ")
      : [entry.teamAName, entry.teamBName].filter(Boolean).join(" vs ");
    if (contextText) {
      editionDetailContextBlock.style.display = "block";
      editionDetailContext.textContent = contextText;
    } else {
      editionDetailContextBlock.style.display = "none";
    }
  }

  if (editionDetailPreview) {
    editionDetailPreview.innerHTML = "";
    if (isHistorical) {
      renderDocumentedSessionMedia(editionDetailPreview, entry, "Documentation pending.");
    } else {
      const board = findBoardById(entry.boardId);
      if (board) {
        editionDetailPreview.appendChild(createBoardArtifactPreview(board));
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "historical-placeholder";
        placeholder.textContent = "Board preview unavailable.";
        editionDetailPreview.appendChild(placeholder);
      }
    }
  }

  if (editionDetailNotesBlock && editionDetailNotes) {
    if (entry.notes) {
      editionDetailNotesBlock.style.display = "block";
      editionDetailNotes.textContent = entry.notes;
    } else {
      editionDetailNotesBlock.style.display = "none";
    }
  }

  if (editionDetailImages) {
    editionDetailImages.style.display = isHistorical ? "none" : "block";
  }

  renderDetailImage(editionDetailBoardImage, null, "Board documentation not provided");
  renderDetailImage(editionDetailEventImage, null, "Event documentation not provided");

  if (editionDetailStats) {
    if (isHistorical) {
      renderDocumentedSessionStats(editionDetailStats, entry);
    } else {
      const lines = [];
      const board = findBoardById(entry.boardId);
      const challengeDeck = findDeckById(entry.challengeDeckId);
      const interventionDeck = findDeckById(entry.interventionDeckId);
      const wildcardDeck = findDeckById(entry.wildcardDeckId);
      if (board) lines.push(`Board: ${board.name || "Untitled"} (${board.size} wedges)`);
      if (challengeDeck) lines.push(`Challenge deck: ${challengeDeck.cardIds?.length || 0} cards`);
      if (interventionDeck) lines.push(`Intervention deck: ${interventionDeck.cardIds?.length || 0} cards`);
      if (wildcardDeck) lines.push(`Wildcard deck: ${wildcardDeck.cardIds?.length || 0} cards`);
      const timestamp = entry.updatedAt || entry.createdAt;
      if (timestamp) lines.push(`Updated ${new Date(timestamp).toLocaleString()}`);
      renderEditionDetailStats(editionDetailStats, lines);
    }
  }

  if (editionDetailOpen) {
    editionDetailOpen.disabled = false;
    editionDetailOpen.textContent = isHistorical
      ? "Open in Edition Builder"
      : "Open in Edition Builder";
  }

  const byType = isHistorical ? getSessionCardIdsByType(entry) : null;
  const boardSaved = isHistorical ? Boolean(getDerivedBoardForSession(entry)) : false;
  const challengeSaved = isHistorical ? Boolean(getDerivedDeckForSession(entry, "challenge")) : false;
  const interventionSaved = isHistorical ? Boolean(getDerivedDeckForSession(entry, "intervention")) : false;
  const wildcardSaved = isHistorical ? Boolean(getDerivedDeckForSession(entry, "wildcard")) : false;

  const setSaveButton = (btn, visible, saved, label, savedLabel, disabledReason) => {
    if (!btn) return;
    btn.style.display = visible ? "inline-flex" : "none";
    if (!visible) return;
    btn.disabled = Boolean(saved || disabledReason);
    btn.textContent = saved ? savedLabel : label;
    btn.classList.toggle("is-saved", Boolean(saved));
    btn.title = disabledReason || "";
  };

  setSaveButton(
    editionDetailSaveBoard,
    isHistorical,
    boardSaved,
    "Save board",
    "Board saved",
    entry.boardWedges?.length ? "" : "No board structure available"
  );
  setSaveButton(
    editionDetailSaveChallenge,
    isHistorical,
    challengeSaved,
    "Save challenge deck",
    "Challenge deck saved",
    byType?.challenge?.length ? "" : "No challenge cards documented"
  );
  setSaveButton(
    editionDetailSaveIntervention,
    isHistorical,
    interventionSaved,
    "Save intervention deck",
    "Intervention deck saved",
    byType?.intervention?.length ? "" : "No intervention cards documented"
  );
  setSaveButton(
    editionDetailSaveWildcard,
    isHistorical,
    wildcardSaved,
    "Save wildcard deck",
    "Wildcard deck saved",
    byType?.wildcard?.length ? "" : "No wildcard cards documented"
  );

  editionDetailModal.classList.remove("hidden");
}

function renderDetailPlaceholder(url, label) {
  const box = document.createElement("div");
  box.className = "historical-placeholder";
  if (url) {
    box.style.backgroundImage = `url('${url}')`;
    box.style.backgroundSize = "cover";
    box.style.backgroundPosition = "center";
    box.textContent = "";
  } else {
    box.textContent = label;
  }
  return box;
}

function closeEditionDetailModal() {
  if (!editionDetailModal) return;
  editionDetailModal.classList.add("hidden");
  activeEditionDetail = null;
}

function handleHistoricalEditionSave(event) {
  event.preventDefault();
  const statusEl = document.getElementById("historical-status");
  const errorEl = document.getElementById("historical-error");
  const titleInput = document.getElementById("hist-title");
  if (!titleInput) return;

  const title = (titleInput.value || "").trim();
  if (!title) {
    if (errorEl) errorEl.textContent = "Title is required.";
    if (statusEl) statusEl.textContent = "";
    return;
  }

  const now = new Date().toISOString();
  const entry = {
    id: `historical-${Date.now()}`,
    title,
    date: (document.getElementById("hist-date")?.value || "").trim(),
    location: (document.getElementById("hist-location")?.value || "").trim(),
    boardSize: Number(document.getElementById("hist-board-size")?.value) || null,
    description: (document.getElementById("hist-description")?.value || "").trim(),
    notes: (document.getElementById("hist-notes")?.value || "").trim(),
    boardImage: (document.getElementById("hist-board-image")?.value || "").trim(),
    eventImage: (document.getElementById("hist-event-image")?.value || "").trim(),
    createdAt: now,
    updatedAt: now,
    editionKind: "historical"
  };

  const filtered = (state.historicalEditions || []).filter((item) => item?.id !== entry.id);
  state.historicalEditions = [entry, ...filtered];
  saveHistoricalEditions(state.historicalEditions);

  if (statusEl) statusEl.textContent = "Documented session saved.";
  if (errorEl) errorEl.textContent = "";
  event.target?.reset?.();
  renderEditionGallery();
}

function formatEuro(amount) {
  const value = typeof amount === "number" ? amount : 0;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
}

function hasCardArtwork(card = {}) {
  if (card.hasArtwork === true) return true;
  if (Array.isArray(card.visualVariants) && card.visualVariants.length > 0) return true;
  if (card.artworkAuthor) return true;
  if (card.imagePath && !String(card.imagePath).startsWith("data:")) return true;
  return false;
}

function isCommonsPatronageCandidate(card = {}) {
  if (card.visibility === "private") return false;
  if (card.sharingStatus === "commons_pending") return true;
  return card.visibility === "commons";
}

function isOpenCommissionCard(card = {}) {
  return Boolean(card.isUserCreated) && isCommonsPatronageCandidate(card) && !hasCardArtwork(card);
}

function getPatronageBrowseState() {
  return {
    activeTypeFilter: ["challenge", "intervention", "wildcard"].includes(patronageFilter) ? patronageFilter : "all",
    activeStatusFilter: ["seeking_support", "funded", "released"].includes(patronageFilter) ? patronageFilter : "all"
  };
}

function getPatronageBrowseStatus(item = {}) {
  if (item.entryKind === "commission") return "seeking_support";
  return item.status || "seeking_support";
}

function matchesPatronageBrowseState(item = {}, browseState = getPatronageBrowseState()) {
  const itemType = normalizeType(item.patronageType || item.type);
  if (browseState.activeTypeFilter !== "all" && itemType !== browseState.activeTypeFilter) return false;
  if (browseState.activeStatusFilter !== "all" && getPatronageBrowseStatus(item) !== browseState.activeStatusFilter) return false;
  return true;
}

function getArtworkFundingEntries(browseState = getPatronageBrowseState()) {
  return openPatronageEntries
    .filter((entry) => hasCardArtwork(entry))
    .filter((entry) => matchesPatronageBrowseState(entry, browseState))
    .map((entry) => getPatronageDisplayEntry(entry));
}

function getOpenCommissionEntries(browseState = getPatronageBrowseState()) {
  return getAllCards()
    .filter((card) => isOpenCommissionCard(card))
    .map((card) => ({
      id: `commission-${card.id}`,
      sourceCardId: card.id,
      title: card.title || "Untitled",
      patronageType: normalizeType(card.type),
      description: card.text || "No prompt provided.",
      authorName: card.author || null,
      sourceReference: card.sourceReference || card.source || null,
      tags: Array.isArray(card.tags) ? card.tags : [],
      visibility: card.visibility,
      sharingStatus: card.sharingStatus || null,
      createdAt: card.createdAt || null,
      sourceType: card.isUserCreated ? "community_submission" : "commissioned",
      commissionStatus: card.artworkStatus || "open_commission",
      moderationStatus: card.sharingStatus === "commons_pending" ? "pending" : "approved",
      hasArtwork: false,
      entryKind: "commission"
    }))
    .filter((entry) => matchesPatronageBrowseState(entry, browseState))
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

function renderPatronageSummary(container) {
  if (!container) return;
  const totalRaised = 30860;
  const releasedToArtists = 16940;
  const commonsPool = 8420;
  const worksFunded = 29;

  container.innerHTML = `
    <div class="patronage-stat">
      <p class="muted">Total raised</p>
      <p class="patronage-stat-value">${formatEuro(totalRaised)}</p>
    </div>
    <div class="patronage-stat">
      <p class="muted">Released to artists</p>
      <p class="patronage-stat-value">${formatEuro(releasedToArtists)}</p>
    </div>
    <div class="patronage-stat">
      <p class="muted">Added to Game Commons Pool</p>
      <p class="patronage-stat-value">${formatEuro(commonsPool)}</p>
    </div>
    <div class="patronage-stat">
      <p class="muted">Works funded</p>
      <p class="patronage-stat-value">${worksFunded}</p>
    </div>
  `;
}

function renderPatronageFlow(container) {
  if (!container) return;
  container.innerHTML = `
    <div class="patronage-flow-header">
      <div>
        <p class="eyebrow">How support flows</p>
        <p class="muted">Support the open release of card artworks into the Game Commons.</p>
      </div>
    </div>
    <div class="patronage-flow-grid">
      <div class="patronage-flow-stage">
        <p class="muted">Before release target</p>
        <ul>
          <li><strong>85%</strong> → artist</li>
          <li><strong>15%</strong> → platform maintenance & moderation</li>
        </ul>
      </div>
      <div class="patronage-flow-stage">
        <p class="muted">After target (until cap)</p>
        <ul>
          <li><strong>30%</strong> → artist</li>
          <li><strong>70%</strong> → Game Commons Pool</li>
        </ul>
      </div>
      <div class="patronage-flow-stage">
        <p class="muted">After cap</p>
        <ul>
          <li><strong>100%</strong> → Game Commons Pool</li>
        </ul>
      </div>
    </div>
    <div class="patronage-benefits">
      <p class="muted">What supporters receive</p>
      <ul class="patronage-benefit-list">
        <li>Visible supporter mark on the digital card</li>
        <li>Credit when the card appears in documented play</li>
        <li>Supporter edition physical card</li>
        <li>A direct role in releasing the artwork into the commons</li>
      </ul>
    </div>
  `;
}

function renderPatronageFilters(filterRow) {
  if (!filterRow) return;
  filterRow.innerHTML = "";

  patronageFilters.forEach(({ value, label }) => {
    const btn = document.createElement("button");
    btn.className = `chip patronage-filter${value === patronageFilter ? " is-active" : ""}`;
    btn.dataset.filter = value;
    btn.textContent = label;
    btn.addEventListener("click", () => {
      patronageFilter = value;
      renderOpenPatronage();
    });
    filterRow.appendChild(btn);
  });
}

function renderPatronageMedia(container, imagePath) {
  if (!container) return;
  container.innerHTML = "";
  const placeholder = document.createElement("div");
  placeholder.className = "patronage-placeholder";
  placeholder.setAttribute("aria-hidden", "true");

  if (imagePath) {
    const img = document.createElement("img");
    img.src = imagePath;
    img.alt = "";
    img.className = "patronage-image";
    img.onload = () => placeholder.classList.add("is-hidden");
    img.onerror = () => {
      img.remove();
      placeholder.classList.remove("is-hidden");
    };
    container.appendChild(img);
  }

  container.appendChild(placeholder);
}

function createPatronageCard(entry) {
  const typeLabels = {
    challenge: "Challenge Artwork",
    intervention: "Intervention Artwork",
    wildcard: "Wildcard Artwork"
  };

  const statusLabels = {
    seeking_support: "Seeking support",
    funded: "Funded",
    released: "Released to commons"
  };

  const card = document.createElement("article");
  card.className = "patronage-card";
  card.addEventListener("click", () => openPatronageDetail(entry));

  const media = document.createElement("div");
  media.className = "patronage-media";
  renderPatronageMedia(media, entry.imagePath);
  card.appendChild(media);

  const body = document.createElement("div");
  body.className = "patronage-card-body";

  const title = document.createElement("h3");
  title.textContent = entry.title || "Untitled";
  body.appendChild(title);

  const artist = document.createElement("p");
  artist.className = "patronage-artist";
  artist.textContent = entry.artistName || "Unknown artist";
  body.appendChild(artist);

  const metaRow = document.createElement("div");
  metaRow.className = "patronage-meta-row";

  const type = document.createElement("span");
  type.className = "patronage-type";
  type.textContent = typeLabels[entry.patronageType] || "Artwork";
  metaRow.appendChild(type);

  const badge = document.createElement("span");
  badge.className = `patronage-badge status-${entry.status}`;
  badge.textContent = statusLabels[entry.status] || "Status";
  metaRow.appendChild(badge);

  body.appendChild(metaRow);

  const slotsTotal = Math.max(entry.coreSupportersTarget || entry.minSupporters || 0, 0);
  const slotsFilled = Math.min(entry.currentSupporters || 0, slotsTotal || 0);
  const slotPrice = entry.suggestedContribution || 0;
  const target = entry.artistTarget || 0;
  const raised = entry.currentSupport || 0;

  const supportList = document.createElement("div");
  supportList.className = "patronage-card-support";

  const slotLine = document.createElement("p");
  slotLine.className = "patronage-support-line";
  slotLine.textContent = `${formatEuro(slotPrice)} supporter slot`;
  supportList.appendChild(slotLine);

  const slotsLine = document.createElement("p");
  slotsLine.className = "patronage-support-line";
  slotsLine.textContent = `${slotsFilled}/${slotsTotal} slots filled`;
  supportList.appendChild(slotsLine);

  const raisedLine = document.createElement("p");
  raisedLine.className = "patronage-support-line";
  raisedLine.textContent = `${formatEuro(raised)} / ${formatEuro(target)} release target`;
  supportList.appendChild(raisedLine);

  body.appendChild(supportList);

  const affordance = document.createElement("span");
  affordance.className = "patronage-affordance";
  affordance.textContent = "View details";
  body.appendChild(affordance);

  card.appendChild(body);
  return card;
}

function createPatronageCommissionCard(entry) {
  const card = document.createElement("article");
  card.className = "patronage-card patronage-commission-card";
  card.addEventListener("click", () => openPatronageDetail(entry));

  const media = document.createElement("div");
  media.className = "patronage-media patronage-media--placeholder";
  const placeholderLabel = document.createElement("div");
  placeholderLabel.className = "patronage-placeholder-label";
  placeholderLabel.innerHTML = "Open commission<br><span>Prompt awaiting artwork</span>";
  media.appendChild(placeholderLabel);
  card.appendChild(media);

  const body = document.createElement("div");
  body.className = "patronage-card-body";

  const type = document.createElement("p");
  type.className = "patronage-type";
  type.textContent = `${formatTypeLabel(entry.patronageType)} commission`;
  body.appendChild(type);

  const title = document.createElement("h3");
  title.textContent = entry.title || "Untitled";
  body.appendChild(title);

  const excerpt = document.createElement("p");
  excerpt.className = "patronage-commission-excerpt";
  excerpt.textContent = entry.description || "No prompt provided.";
  body.appendChild(excerpt);

  if (entry.authorName) {
    const author = document.createElement("p");
    author.className = "patronage-artist";
    author.textContent = `Author: ${entry.authorName}`;
    body.appendChild(author);
  }

  if (entry.sourceReference) {
    const source = document.createElement("p");
    source.className = "patronage-funding";
    source.textContent = `Source: ${entry.sourceReference}`;
    body.appendChild(source);
  }

  if (entry.tags?.length) {
    const tags = document.createElement("div");
    tags.className = "patronage-commission-tags";
    entry.tags.slice(0, 4).forEach((tag) => {
      const chip = document.createElement("span");
      chip.className = "patronage-tag";
      chip.textContent = tag;
      tags.appendChild(chip);
    });
    body.appendChild(tags);
  }

  const progress = document.createElement("div");
  progress.className = "patronage-commission-progress";

  const progressBar = document.createElement("div");
  progressBar.className = "patronage-commission-progress-bar";
  const progressFill = document.createElement("span");
  progressBar.appendChild(progressFill);
  progress.appendChild(progressBar);

  const progressLabel = document.createElement("p");
  progressLabel.className = "patronage-commission-progress-label";
  progressLabel.textContent = "Awaiting artwork · open for commission";
  progress.appendChild(progressLabel);

  body.appendChild(progress);

  const statusRow = document.createElement("div");
  statusRow.className = "patronage-commission-tags patronage-commission-statuses";

  if (entry.moderationStatus === "pending") {
    const moderationBadge = document.createElement("span");
    moderationBadge.className = "patronage-tag is-pending";
    moderationBadge.textContent = "Pending moderation";
    statusRow.appendChild(moderationBadge);
  }

  const commonsStatus = document.createElement("span");
  commonsStatus.className = "patronage-tag";
  commonsStatus.textContent = "Shared in Game Commons";
  statusRow.appendChild(commonsStatus);

  body.appendChild(statusRow);

  const note = document.createElement("p");
  note.className = "patronage-commission-note";
  note.textContent = "This prompt is shared in the Game Commons and ready for artist interpretation.";
  body.appendChild(note);

  const affordance = document.createElement("span");
  affordance.className = "patronage-affordance";
  affordance.textContent = "View details";
  body.appendChild(affordance);

  card.appendChild(body);
  return card;
}

function ensurePatronageSection(page, className, title, description, insertAfter) {
  let section = page.querySelector(`.${className}`);
  if (!section) {
    section = document.createElement("div");
    section.className = `patronage-section ${className}`;
    if (insertAfter?.nextSibling) {
      page.insertBefore(section, insertAfter.nextSibling);
    } else {
      page.appendChild(section);
    }
  }

  section.innerHTML = "";
  const header = document.createElement("div");
  header.className = "panel-header patronage-section-header";
  const h3 = document.createElement("h3");
  h3.textContent = title;
  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = description;
  header.appendChild(h3);
  header.appendChild(p);
  section.appendChild(header);
  return section;
}

function renderOpenPatronage() {
  const section = document.getElementById("section-open-patronage");
  if (!section) return;

  const page = section.querySelector(".patronage-page");
  if (!page) return;

  Array.from(page.children).forEach((child) => {
    if (child.classList?.contains("patronage-grid")) child.remove();
  });

  page.querySelector(".patronage-section-filter-row")?.remove();

  const browseState = getPatronageBrowseState();

  let summaryRow = page.querySelector(".patronage-summary");
  if (!summaryRow) {
    summaryRow = document.createElement("div");
    summaryRow.className = "patronage-summary";
    page.insertBefore(summaryRow, page.firstChild);
  }
  renderPatronageSummary(summaryRow);

  let flowBlock = page.querySelector(".patronage-flow");
  if (!flowBlock) {
    flowBlock = document.createElement("div");
    flowBlock.className = "patronage-flow";
    page.insertBefore(flowBlock, summaryRow.nextSibling);
  }
  renderPatronageFlow(flowBlock);

  let filterRow = page.querySelector(".patronage-browse-filter-row");
  if (!filterRow) {
    filterRow = document.createElement("div");
    filterRow.className = "filter-row patronage-filter-row patronage-browse-filter-row";
    filterRow.setAttribute("role", "toolbar");
    filterRow.setAttribute("aria-label", "Patronage filters");
    page.insertBefore(filterRow, flowBlock.nextSibling);
  }
  renderPatronageFilters(filterRow);

  const fundingSection = ensurePatronageSection(
    page,
    "patronage-funding-section",
    "Artwork Funding",
    "Portrait artworks ready for support, release, and commons stewardship.",
    filterRow
  );
  let fundingGrid = fundingSection.querySelector(".patronage-grid");
  if (!fundingGrid) {
    fundingGrid = document.createElement("div");
    fundingGrid.className = "patronage-grid";
    fundingSection.appendChild(fundingGrid);
  }
  fundingGrid.innerHTML = "";
  const filteredFunding = getArtworkFundingEntries(browseState);
  filteredFunding.forEach((entry) => fundingGrid.appendChild(createPatronageCard(entry)));
  if (!filteredFunding.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No artwork funding entries match the current filter.";
    fundingGrid.appendChild(empty);
  }

  const commissionsSection = ensurePatronageSection(
    page,
    "patronage-commission-section",
    "Open Artwork Commissions",
    "Prompt cards awaiting an artist to bring them into the commons.",
    fundingSection
  );
  let commissionsGrid = commissionsSection.querySelector(".patronage-grid");
  if (!commissionsGrid) {
    commissionsGrid = document.createElement("div");
    commissionsGrid.className = "patronage-grid patronage-commission-grid";
    commissionsSection.appendChild(commissionsGrid);
  }
  commissionsGrid.innerHTML = "";
  const filteredCommissions = getOpenCommissionEntries(browseState);
  filteredCommissions.forEach((entry) => commissionsGrid.appendChild(createPatronageCommissionCard(entry)));
  if (!filteredCommissions.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No open commissions match the current filter.";
    commissionsGrid.appendChild(empty);
  }
  ensurePatronageDetailModal(page);
}

function ensurePatronageDetailModal(page) {
  if (patronageDetail) return;
  const overlay = document.createElement("div");
  overlay.className = "patronage-detail-overlay hidden";

  const panel = document.createElement("div");
  panel.className = "patronage-detail";

  const closeBtn = document.createElement("button");
  closeBtn.className = "patronage-detail-close";
  closeBtn.setAttribute("aria-label", "Close detail");
  closeBtn.textContent = "×";
  closeBtn.addEventListener("click", closePatronageDetail);

  const layout = document.createElement("div");
  layout.className = "patronage-detail-layout";

  const image = document.createElement("div");
  image.className = "patronage-detail-image";
  image.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "patronage-detail-content";

  const titleLabel = document.createElement("p");
  titleLabel.className = "muted patronage-detail-label";
  titleLabel.textContent = "Artwork title";
  const title = document.createElement("h3");
  title.className = "patronage-detail-title";

  const promptLabel = document.createElement("p");
  promptLabel.className = "muted patronage-detail-label";
  promptLabel.textContent = "Card prompt";
  const prompt = document.createElement("p");
  prompt.className = "patronage-detail-description";

  const meta = document.createElement("div");
  meta.className = "patronage-detail-meta";

  content.appendChild(titleLabel);
  content.appendChild(title);
  content.appendChild(promptLabel);
  content.appendChild(prompt);
  content.appendChild(meta);

  layout.appendChild(image);
  layout.appendChild(content);

  panel.appendChild(closeBtn);
  panel.appendChild(layout);
  overlay.appendChild(panel);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closePatronageDetail();
  });

  patronageDetail = {
    overlay,
    title,
    prompt,
    meta,
    image
  };

  page.appendChild(overlay);
}

function openPatronageDetail(entry) {
  if (!patronageDetail) return;
  if (entry.entryKind === "commission") {
    patronageDetail.title.textContent = entry.title || "Untitled";
    patronageDetail.prompt.textContent = entry.description || "No prompt provided.";
    renderPatronageMedia(patronageDetail.image, null);
    patronageDetail.meta.innerHTML = `
      <div class="patronage-detail-row">
        <span class="patronage-detail-pill">${formatTypeLabel(entry.patronageType)}</span>
        <span class="patronage-detail-pill">Open for commission</span>
        <span class="patronage-detail-pill">${entry.moderationStatus === "pending" ? "Pending moderation" : "Shared in Game Commons"}</span>
      </div>
      <div class="patronage-detail-section">
        <p class="muted patronage-detail-section-title">Commission status</p>
        <p class="patronage-detail-description">This prompt is ready for artist interpretation and open commissioning.</p>
        <p class="patronage-detail-description muted">${entry.moderationStatus === "pending"
          ? "Shared to the Game Commons and pending moderation."
          : "Visible in the commons and ready for commissioning."}</p>
      </div>
      ${entry.authorName ? `<p class="patronage-detail-description"><strong>Author:</strong> ${entry.authorName}</p>` : ""}
      ${entry.sourceReference ? `<p class="patronage-detail-description"><strong>Source:</strong> ${entry.sourceReference}</p>` : ""}
      ${entry.tags?.length ? `<div class="patronage-commission-tags">${entry.tags.map((tag) => `<span class="patronage-tag">${tag}</span>`).join("")}</div>` : ""}
      <div class="patronage-detail-section">
        <p class="muted patronage-detail-section-title">How it moves forward</p>
        <ul class="patronage-benefit-list">
          <li>Commissioned by moderators or stewarded by the DAO</li>
          <li>Open to artist or community submission</li>
          <li>Released into the commons once artwork is ready</li>
        </ul>
      </div>
    `;
    patronageDetail.overlay.classList.remove("hidden");
    return;
  }

  const typeLabels = {
    challenge: "Challenge Artwork",
    intervention: "Intervention Artwork",
    wildcard: "Wildcard Artwork"
  };
  const statusLabels = {
    seeking_support: "Seeking support",
    funded: "Funded",
    released: "Released to commons"
  };
  const sourceLabels = {
    commissioned: "Commissioned",
    community_submission: "Community submission"
  };

  const coreTarget = Math.max(entry.coreSupportersTarget || entry.minSupporters || 0, 0);
  const supporters = Math.max(entry.currentSupporters || entry.supporterCount || 0, 0);
  const coreFilled = Math.min(supporters, coreTarget || supporters);
  const supporterSlots = Math.max(coreTarget || 1, 1);
  const minSupporters = coreTarget || entry.minSupporters || 0;
  const suggestedContribution = Math.max(entry.suggestedContribution || 0, 0);

  const targetFromStructure = minSupporters && suggestedContribution ? minSupporters * suggestedContribution : 0;
  const target = Math.max(entry.artistTarget || targetFromStructure || 0, 0);
  const cap = Math.max(entry.artistCap || target || 1, target || 1);
  const current = Math.max(entry.currentSupport || 0, 0);
  const bufferMultiplier = 1.1; // leave breathing room beyond cap to show commons release
  const maxValue = Math.max(cap * bufferMultiplier, 1);
  const targetPct = Math.min(100, (target / maxValue) * 100).toFixed(2);
  const capPct = Math.min(100, (cap / maxValue) * 100).toFixed(2);
  const progressPct = Math.min(100, (current / maxValue) * 100).toFixed(2);

  let statusText = "Currently funding the release target.";
  if (current >= cap) {
    statusText = "Released to the commons — further support now strengthens the Game Commons Pool.";
  } else if (current >= target) {
    statusText = "Target reached — new support flows into commons overflow.";
  }

  patronageDetail.title.textContent = entry.title || "Untitled";
  patronageDetail.prompt.textContent = entry.description || "No prompt provided.";
  renderPatronageMedia(patronageDetail.image, entry.imagePath);

  patronageDetail.meta.innerHTML = `
    <div class="patronage-detail-row">
      <span class="patronage-detail-pill">${typeLabels[entry.patronageType] || "Artwork"}</span>
      <span class="patronage-detail-pill">${statusLabels[entry.status] || "Status"}</span>
      <span class="patronage-detail-pill">${sourceLabels[entry.sourceType] || "Source"}</span>
    </div>
    <p class="patronage-detail-artist">Artist: ${entry.artistName || "Unknown"}</p>
    <div class="patronage-detail-section">
      <p class="muted patronage-detail-section-title">Support summary</p>
      <div class="patronage-support-summary">
        <div class="summary-item"><p class="muted">Supporter slot</p><p class="summary-value">${suggestedContribution ? formatEuro(suggestedContribution) : "€—"}</p></div>
        <div class="summary-item"><p class="muted">Slots filled</p><p class="summary-value">${coreFilled} / ${coreTarget || supporterSlots}</p></div>
        <div class="summary-item"><p class="muted">Raised</p><p class="summary-value">${formatEuro(current)}</p></div>
        <div class="summary-item"><p class="muted">Release target</p><p class="summary-value">${formatEuro(target)}</p></div>
        <div class="summary-item"><p class="muted">Cap</p><p class="summary-value">${formatEuro(cap)}</p></div>
        <div class="summary-item"><p class="muted">Supporters</p><p class="summary-value">${supporters}</p></div>
      </div>
    </div>
    <div class="patronage-detail-section">
      <p class="muted patronage-detail-section-title">Progress</p>
      <div class="patronage-progress" style="--progress:${progressPct}%; --target:${targetPct}%; --cap:${capPct}%">
        <div class="patronage-progress-track">
          <div class="patronage-progress-fill"></div>
        </div>
        <div class="patronage-progress-markers">
          <span class="patronage-progress-marker is-target">Release target</span>
          <span class="patronage-progress-marker is-overflow">Commons overflow</span>
          <span class="patronage-progress-marker is-cap">Cap / release completion</span>
        </div>
      </div>
      <p class="journey-status">${statusText}</p>
    </div>
    <div class="patronage-detail-section patronage-detail-flow">
      <p class="muted patronage-detail-section-title">Support flow</p>
      <div class="patronage-flow-mini">
        <div>
          <p class="muted">Before release target</p>
          <p>85% artist · 15% platform maintenance & moderation</p>
        </div>
        <div>
          <p class="muted">After target (until cap)</p>
          <p>30% artist · 70% Game Commons Pool</p>
        </div>
        <div>
          <p class="muted">After cap</p>
          <p>100% Game Commons Pool</p>
        </div>
      </div>
    </div>
    <div class="patronage-detail-section">
      <p class="muted patronage-detail-section-title">What supporters receive</p>
      <ul class="patronage-benefit-list">
        <li>Visible supporter mark on the digital card</li>
        <li>Visible credit when the card is used in documented play</li>
        <li>Supporter edition physical card</li>
        <li>Direct role in releasing the artwork into the commons</li>
      </ul>
    </div>
    <p class="patronage-support-note">Support the open release of this artwork into the Game Commons.</p>
  `;

  patronageDetail.overlay.classList.remove("hidden");
}

function closePatronageDetail() {
  if (!patronageDetail) return;
  patronageDetail.overlay.classList.add("hidden");
}

function renderAll() {
  rebuildCardsMap();
  renderDashboard();
  renderCardGallery();
  renderDiscursiveBattleground();
  renderGallery("challenge");
  renderGallery("intervention");
  renderGallery("wildcard");
  renderPrivate();
  renderEditionGallery();
  renderOpenPatronage();
  renderDao();
  renderDeckBrowser();
  renderDeckEditor();
  renderDeckLibrary();
  renderBoardBuilder();
  renderEditionBuilder();
  renderSimulatorModule();
}

// Navigation
const navButtons = document.querySelectorAll(".nav-button");
const sections = document.querySelectorAll(".section");
const moduleTitleEl = document.getElementById("module-title");
const moduleDescEl = document.getElementById("module-description");

const editionFilterButtons = Array.from(document.querySelectorAll(".edition-filter"));
const daoTabs = Array.from(document.querySelectorAll(".dao-tab"));
const daoPanels = Array.from(document.querySelectorAll(".dao-panel"));

const moduleDescriptions = {
  dashboard: {
    title: "Commons Dashboard",
    description:
      "A curated front page for the Game Commons with the next session, upcoming in-person events, featured cards, and the latest archive updates."
  },
  "card-gallery": {
    title: "Card Gallery",
    description:
      "Browse all challenge, intervention, and wildcard cards in one unified gallery, or switch by type using the gallery tabs."
  },
  "discursive-battleground": {
    title: "Discursive Battlegrounds",
    description:
      "Explore how buzzwords and transition arenas connect across the shared vocabulary, and how they have been used across different designs."
  },
  challenge: {
    title: "Challenge Cards",
    description:
      "Explore structural barriers, lock-ins, and crises that shape the terrain of change. Browse the card archive and save useful prompts to your User Gallery for building decks."
  },
  intervention: {
    title: "Intervention Cards",
    description:
      "Browse strategies, tactics, and transformative interventions. Save promising moves to your User Gallery and assemble them later into playable decks."
  },
  wildcard: {
    title: "Wildcard Cards",
    description:
      "Unexpected shocks, openings, and disruptions. Wildcards introduce contingency into the game and can radically shift the balance of play."
  },
  private: {
    title: "User Gallery",
    description:
      "This is your personal working library. Here you can access the cards, decks, boards, editions, and saved vocabulary objects you want close at hand."
  },
  "edition-gallery": {
    title: "Edition Gallery",
    description: "Browse platform-built editions and documented historical Game-Changers events."
  },
  dao: {
    title: "Game-Changers DAO",
    description: "Vote on upcoming sessions, nominate players, and guide how the Game Commons pool is used."
  },
  "open-patronage": {
    title: "Open Publishing Patronage",
    description: "Support the open release of card artworks into the Game Commons through limited supporter slots."
  },
  maker: {
    title: "Card Maker",
    description:
      "Write a new card prompt and generate a playable card using the official card templates. Your creations can be saved to your User Gallery and used in decks."
  },
  deck: {
    title: "Deck Builder",
    description:
      "Assemble curated decks from the cards in your archive. Decks become reusable artefacts you can combine with boards to create full game editions."
  },
  board: {
    title: "Board Builder",
    description:
      "Design a discursive battleground. Choose buzzwords and transition arenas to construct a modular board for a new game edition."
  },
  edition: {
    title: "Edition Builder",
    description: "Pick one board and three decks, name the teams, and validate a playable edition."
  },
  simulator: {
    title: "Game-Changers: The Game Tabletop Simulator",
    description: "Open a playable edition, configure teams and setup rules, and run a facilitated tabletop session in-browser."
  },
  default: {
    title: "Game-Changers Game Commons Online Platform",
    description: "Explore, create, and assemble artefacts for new game editions."
  }
};

function deriveFieldCountFromWedges(wedgeCount) {
  const count = Number(wedgeCount) || 0;
  if (count === 2) return 4;
  if (count === 3) return 6;
  if (count === 4) return 8;
  if (count === 6) return 12;
  return 0;
}

const SIMULATOR_STANDARD_PROFILES = {
  4: {
    "2v2": { startCardsPerPlayer: 2, sharedCards: 0, drawRule: "none" },
    "3v3": { startCardsPerPlayer: 1, sharedCards: 1, drawRule: "none" }
  },
  6: {
    "2v2": { startCardsPerPlayer: 2, sharedCards: 0, drawRule: "draw_after_first" },
    "3v3": { startCardsPerPlayer: 2, sharedCards: 0, drawRule: "none" }
  },
  8: {
    "2v2": { startCardsPerPlayer: 2, sharedCards: 0, drawRule: "draw_after_first_second" },
    "3v3": {
      startCardsPerPlayer: 2,
      sharedCards: 2,
      drawRule: "none",
      sharedReveal: "One face-up initially; one revealed at round 3."
    }
  },
  12: {
    "2v2": { startCardsPerPlayer: 2, sharedCards: 0, drawRule: "draw_after_first_four" },
    "3v3": { startCardsPerPlayer: 2, sharedCards: 0, drawRule: "draw_after_first_second" }
  }
};

const SIMULATOR_DRAW_RULE_LABELS = {
  none: "None",
  draw_after_first: "Draw one after first use",
  draw_after_first_second: "Draw one after first and second use",
  draw_after_first_four: "Draw one after each of first four uses"
};

function getStandardSetupProfile(fieldCount, teamMode) {
  const byField = SIMULATOR_STANDARD_PROFILES[fieldCount] || {};
  return byField[teamMode] || null;
}

function isManualSetup(teamMode) {
  return teamMode === "1v1" || teamMode === "custom";
}

function getPlayersPerTeam(teamMode) {
  if (teamMode === "1v1") return 1;
  if (teamMode === "2v2") return 2;
  if (teamMode === "3v3") return 3;
  return null;
}

function getSimulatorValidation(playableEdition, fieldCount, teamMode, manualSetup, customPlayers) {
  if (!playableEdition) return { valid: false, message: "Select a playable edition to continue." };
  if (!teamMode) return { valid: false, message: "Select a team mode." };
  if (isManualSetup(teamMode)) {
    const startCards = Number(manualSetup.startCardsPerPlayer);
    const sharedCards = Number(manualSetup.sharedCards);
    if (!Number.isFinite(startCards) || startCards < 0) {
      return { valid: false, message: "Start cards per player must be 0 or higher." };
    }
    if (!Number.isFinite(sharedCards) || sharedCards < 0) {
      return { valid: false, message: "Shared cards count must be 0 or higher." };
    }
    if (!manualSetup.drawRule) {
      return { valid: false, message: "Select a draw rule." };
    }
  } else {
    const profile = getStandardSetupProfile(fieldCount, teamMode);
    if (!profile) return { valid: false, message: "No standard profile matches this board and team size." };
  }

  if (teamMode === "custom") {
    const challengeCount = Number(customPlayers.challenge);
    const interventionCount = Number(customPlayers.intervention);
    if (!Number.isFinite(challengeCount) || challengeCount < 1) {
      return { valid: false, message: "Challenge players must be at least 1." };
    }
    if (!Number.isFinite(interventionCount) || interventionCount < 1) {
      return { valid: false, message: "Intervention players must be at least 1." };
    }
  }

  if (!state.simulator.handVisibility) {
    return { valid: false, message: "Choose hand visibility." };
  }
  if (!state.simulator.distribution) {
    return { valid: false, message: "Choose a distribution mode." };
  }

  return { valid: true, message: "Setup complete. Ready to start." };
}

function parsePlayerNames(value, count, fallbackPrefix) {
  const raw = (value || "").split(",").map((item) => item.trim()).filter(Boolean);
  const names = [];
  for (let i = 0; i < count; i += 1) {
    names.push(raw[i] || `${fallbackPrefix} ${i + 1}`);
  }
  return names;
}

function createCardInstance(card, prefix) {
  return {
    ...card,
    instanceId: `${prefix}-${card.id}-${Math.random().toString(16).slice(2)}`,
    sourceId: card.id
  };
}

function shuffleList(list) {
  const items = [...list];
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function buildDeckInstances(cards, prefix) {
  return cards.map((card, index) => createCardInstance(card, `${prefix}-${index + 1}`));
}

function applyDistributionMode(cards, mode) {
  if (mode === "random") return shuffleList(shuffleList(cards));
  if (mode === "semi") {
    const shuffled = shuffleList(cards);
    return [...shuffled].sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  }
  return shuffleList(cards);
}

function drawFromDeck(deck, count) {
  const drawn = deck.slice(0, count);
  const remaining = deck.slice(count);
  return { drawn, remaining };
}

function applyInitialDistribution(payload) {
  const deckState = payload.deckState;
  const startCards = Number(payload.rulesProfile?.startCardsPerPlayer) || 0;
  const sharedCards = Number(payload.rulesProfile?.sharedCards) || 0;

  payload.players.forEach((player) => {
    const teamKey = player.team === "challenge" ? "challenge" : "intervention";
    const deck = deckState[teamKey] || [];
    const { drawn, remaining } = drawFromDeck(deck, startCards);
    payload.hands[player.id] = drawn;
    deckState[teamKey] = remaining;
  });

  if (sharedCards > 0) {
    const { drawn, remaining } = drawFromDeck(deckState.wildcard || [], sharedCards);
    payload.sharedCards = drawn;
    deckState.wildcard = remaining;
  }

  payload.deckState = deckState;
  payload.discards = {
    challenge: [],
    intervention: [],
    wildcard: []
  };
}

function getOpposingTeam(team) {
  return team === "challenge" ? "intervention" : "challenge";
}

function calculateSimulatorScore(payload) {
  const boardFields = payload.boardFields || [];
  const boardState = payload.boardState || [];
  const fieldMetaById = new Map(boardFields.map((field) => [field.id, field]));
  const statusByBuzzword = {};

  const baseScore = { challenge: 0, intervention: 0, contested: 0 };

  boardState.forEach((field) => {
    const meta = fieldMetaById.get(field.id) || {};
    const buzzword = meta.buzzword || "";
    statusByBuzzword[buzzword] = statusByBuzzword[buzzword] || [];
    statusByBuzzword[buzzword].push(field);

    if (field.status === "challenge") baseScore.challenge += 1;
    if (field.status === "intervention") baseScore.intervention += 1;
    if (field.status === "contested") {
      baseScore.challenge += 1;
      baseScore.intervention += 1;
      baseScore.contested += 1;
    }
  });

  let bonusChallenge = 0;
  let bonusIntervention = 0;
  Object.values(statusByBuzzword).forEach((fields) => {
    if (fields.length < 2) return;
    const challengeOwned = fields.every((field) => field.status === "challenge");
    const interventionOwned = fields.every((field) => field.status === "intervention");
    if (challengeOwned) bonusChallenge += 1;
    if (interventionOwned) bonusIntervention += 1;
  });

  return {
    challenge: baseScore.challenge + bonusChallenge,
    intervention: baseScore.intervention + bonusIntervention,
    contested: baseScore.contested,
    bonusChallenge,
    bonusIntervention
  };
}

function findCardInstance(payload, instanceId) {
  if (!instanceId) return null;
  const hands = payload.hands || {};
  const handMatch = Object.values(hands)
    .flatMap((list) => list || [])
    .find((card) => card.instanceId === instanceId);
  if (handMatch) return handMatch;
  const sharedMatch = (payload.sharedCards || []).find((card) => card.instanceId === instanceId);
  if (sharedMatch) return sharedMatch;
  const discards = payload.discards || {};
  const discardMatch = Object.values(discards)
    .flatMap((list) => list || [])
    .find((card) => card.instanceId === instanceId);
  return discardMatch || null;
}

function renderSimulatorMoveLog(container, log) {
  container.innerHTML = "";
  if (!log.length) {
    container.textContent = "No moves yet.";
    return;
  }
  log.slice(-8).forEach((entry) => {
    const p = document.createElement("p");
    p.textContent = entry.text || entry.type || "Move";
    container.appendChild(p);
  });
}

function renderSimulatorBonusPanel(container, payload) {
  container.innerHTML = "";
  const owned = getBuzzwordOwnership(payload);
  const bonusState = payload.bonusState || { challenge: null, intervention: null };
  const addBlock = (team, label) => {
    const buzzwords = owned[team] || [];
    const wrapper = document.createElement("div");
    const title = document.createElement("p");
    title.textContent = `${label} buzzword control: ${buzzwords.length ? buzzwords.join(", ") : "None"}`;
    wrapper.appendChild(title);

    const current = document.createElement("p");
    current.className = "muted";
    current.textContent = `Bonus: ${bonusState[team] || "Not selected"}`;
    wrapper.appendChild(current);

    if (buzzwords.length && !bonusState[team]) {
      const actions = document.createElement("div");
      actions.className = "simulator-turn-actions";
      const hegemonic = document.createElement("button");
      hegemonic.type = "button";
      hegemonic.className = "chip";
      hegemonic.textContent = "Hegemonic Lock";
      hegemonic.addEventListener("click", () => handleSimulatorBonusChoice(team, "Hegemonic Lock"));
      const narrative = document.createElement("button");
      narrative.type = "button";
      narrative.className = "chip";
      narrative.textContent = "Narrative Expansion";
      narrative.addEventListener("click", () => handleSimulatorBonusChoice(team, "Narrative Expansion"));
      actions.appendChild(hegemonic);
      actions.appendChild(narrative);
      wrapper.appendChild(actions);
    }

    container.appendChild(wrapper);
  };

  addBlock("challenge", "Challenge");
  addBlock("intervention", "Intervention");
}

function renderSimulatorCardList(container, cards, visibility) {
  container.innerHTML = "";
  if (!cards.length) {
    container.textContent = "Empty.";
    return;
  }
  const list = document.createElement("div");
  list.className = "simulator-hand-list";
  cards.forEach((card, index) => {
    const item = document.createElement("div");
    item.className = "simulator-card-chip";
    const label = visibility === "open" ? (card.title || card.id) : `Hidden card ${index + 1}`;
    item.textContent = label;
    list.appendChild(item);
  });
  container.appendChild(list);
}

function renderSimulatorHand(container, payload, team) {
  container.innerHTML = "";
  const visibility = payload.rulesProfile?.handVisibility || "closed";
  const players = (payload.players || []).filter((player) => player.team === team);
  if (!players.length) {
    container.textContent = "No players yet.";
    return;
  }
  const list = document.createElement("div");
  list.className = "simulator-hand-list";
  let cardCount = 0;
  players.forEach((player) => {
    const cards = payload.hands?.[player.id] || [];
    if (!cards.length) return;
    cards.forEach((card, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "simulator-card-chip";
      if (payload.ui?.selectedCardId === card.instanceId) {
        button.classList.add("selected");
      }
      button.dataset.cardId = card.instanceId;
      button.dataset.playerId = player.id;
      button.dataset.team = team;
      button.textContent = visibility === "open" ? (card.title || card.id) : `Hidden card ${index + 1}`;
      list.appendChild(button);
      cardCount += 1;
    });
  });
  if (!cardCount) {
    container.textContent = "No cards in hand.";
    return;
  }
  container.appendChild(list);
}

function renderSimulatorBoardZones(container, payload) {
  container.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "simulator-field-grid";
  (payload.boardState || []).forEach((field) => {
    const meta = (payload.boardFields || []).find((entry) => entry.id === field.id) || {};
    const card = field.cards?.[0];
    const label = meta.buzzword || "Buzzword";
    const arena = meta.arena || "Field";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `simulator-field ${field.status}`;
    if (payload.ui?.selectedFieldId === field.id) {
      btn.classList.add("selected");
    }
    btn.dataset.fieldId = field.id;
    const title = document.createElement("div");
    title.className = "simulator-field-title";
    title.textContent = label;
    const metaEl = document.createElement("div");
    metaEl.className = "simulator-field-meta";
    metaEl.textContent = `${arena}${card ? ` · ${card.title || card.id}` : ""}`;
    btn.appendChild(title);
    btn.appendChild(metaEl);
    grid.appendChild(btn);
  });
  container.appendChild(grid);
}

function addSimulatorLog(payload, text) {
  payload.moveLog = payload.moveLog || [];
  payload.moveLog.push({
    id: `log-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    createdAt: new Date().toISOString()
  });
}

function updateSimulatorSession(mutator) {
  const session = getCurrentSimulatorSession();
  if (!session) return null;
  const payload = JSON.parse(JSON.stringify(session.payload || {}));
  mutator(payload);
  const next = {
    ...session,
    updatedAt: new Date().toISOString(),
    payload
  };
  persistSimulatorSession(next);
  renderSimulatorModule();
  return next;
}

function handleSimulatorBonusChoice(team, choice) {
  updateSimulatorSession((payload) => {
    payload.bonusState = payload.bonusState || { challenge: null, intervention: null };
    if (payload.bonusState[team]) return;
    payload.bonusState[team] = choice;
    addSimulatorLog(payload, `${team} bonus selected: ${choice}.`);
  });
}

function drawWildcardToShared(payload, label, ownerTeam) {
  const deck = payload.deckState?.wildcard || [];
  const { drawn, remaining } = drawFromDeck(deck, 1);
  payload.deckState.wildcard = remaining;
  if (drawn.length) {
    const card = drawn[0];
    card.wheelTag = label;
    card.ownerTeam = ownerTeam || null;
    payload.sharedCards = [...(payload.sharedCards || []), card];
    addSimulatorLog(payload, `${label} added to shared cards.`);
    return true;
  }
  addSimulatorLog(payload, "No wildcard cards remaining to draw.");
  return false;
}

function handleSimulatorWheelOutcome(outcome) {
  updateSimulatorSession((payload) => {
    if (!payload.wheelState?.enabled) return;
    payload.wheelState.lastOutcome = outcome;
    payload.wheelState.enabled = false;
    if (outcome === "challenge_shared") {
      drawWildcardToShared(payload, "Challenge shared card", "challenge");
      return;
    }
    if (outcome === "intervention_shared") {
      drawWildcardToShared(payload, "Intervention shared card", "intervention");
      return;
    }
    if (outcome === "coopt") {
      payload.wildcardState.tokens.push({ id: `token-${Date.now()}`, type: "co-optation" });
      addSimulatorLog(payload, "Co-optation token added.");
      return;
    }
    if (outcome === "trojan") {
      payload.wildcardState.tokens.push({ id: `token-${Date.now()}`, type: "trojan-horse" });
      addSimulatorLog(payload, "Trojan horse token added.");
      return;
    }
    if (outcome === "wildcard") {
      drawWildcardToShared(payload, "Wildcard", null);
      return;
    }
    if (outcome === "scenario") {
      drawWildcardToShared(payload, "Scenario wildcard", null);
    }
  });
}

function renderSimulatorSessionList(container) {
  container.innerHTML = "";
  const sessions = loadSimulatorSessions();
  if (!sessions.length) {
    container.textContent = "No saved sessions yet.";
    return;
  }
  sessions.slice(0, 5).forEach((session) => {
    const card = document.createElement("div");
    card.className = "simulator-session-card";
    const title = document.createElement("p");
    title.textContent = session.title || "Untitled session";
    const meta = document.createElement("p");
    meta.className = "muted";
    meta.textContent = session.updatedAt ? `Updated ${new Date(session.updatedAt).toLocaleString()}` : "";
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.textContent = "Resume";
    button.addEventListener("click", () => {
      saveSimulatorCurrentSessionId(session.id);
      state.simulator.currentSessionId = session.id;
      renderSimulatorModule();
    });
    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(button);
    container.appendChild(card);
  });
}

function handleSimulatorSelectCard(cardId, playerId, team) {
  updateSimulatorSession((payload) => {
    if (payload.roundState?.activeTeam !== team) return;
    payload.ui.selectedCardId = cardId;
    payload.ui.selectedPlayerId = playerId;
    payload.ui.selectedTeam = team;
  });
}

function handleSimulatorSelectField(fieldId) {
  updateSimulatorSession((payload) => {
    const response = payload.turnState?.responseRequired;
    if (response && response.fieldId !== fieldId) return;
    payload.ui.selectedFieldId = fieldId;
  });
}

function handleSimulatorPlaySelectedCard() {
  updateSimulatorSession((payload) => {
    const phase = payload.turnState?.phase || "decision";
    if (phase !== "decision") return;
    const cardId = payload.ui?.selectedCardId;
    const fieldId = payload.ui?.selectedFieldId;
    const playerId = payload.ui?.selectedPlayerId;
    const team = payload.ui?.selectedTeam;
    if (!cardId || !fieldId || !playerId || !team) return;
    if (payload.roundState?.activeTeam !== team) return;
    const field = (payload.boardState || []).find((entry) => entry.id === fieldId);
    const response = payload.turnState?.responseRequired;
    if (!field) return;
    if (response) {
      if (response.fieldId !== fieldId || response.team !== team) return;
      if (field.status === "contested") return;
    } else if (field.status !== "unclaimed") {
      return;
    }
    const hand = payload.hands?.[playerId] || [];
    const idx = hand.findIndex((card) => card.instanceId === cardId);
    if (idx < 0) return;
    const [card] = hand.splice(idx, 1);
    payload.hands[playerId] = hand;
    payload.turnState.pendingMove = { team, card, fieldId, playerId, isResponse: Boolean(response) };
    payload.turnState.phase = "performance";
    payload.turnState.audienceScore = null;
    payload.turnState.audienceNote = "";
    payload.turnState.roll = null;
    addSimulatorLog(payload, `${team} played "${card.title || card.id}" in ${fieldId}.`);
  });
}

function handleSimulatorAdvancePhase() {
  updateSimulatorSession((payload) => {
    const phase = payload.turnState?.phase || "decision";
    if (!payload.turnState?.pendingMove) return;
    if (phase === "performance") payload.turnState.phase = "audience";
    if (phase === "audience") payload.turnState.phase = "note";
    if (phase === "note") payload.turnState.phase = "roll";
  });
}

function handleSimulatorAudienceScore(value) {
  updateSimulatorSession((payload) => {
    if (!payload.turnState) return;
    payload.turnState.audienceScore = value;
  });
}

function handleSimulatorAudienceNote(value) {
  updateSimulatorSession((payload) => {
    if (!payload.turnState) return;
    payload.turnState.audienceNote = value;
  });
}

function handleSimulatorRoll() {
  updateSimulatorSession((payload) => {
    const phase = payload.turnState?.phase || "decision";
    if (phase !== "roll") return;
    const move = payload.turnState?.pendingMove;
    if (!move) return;
    const score = Number(payload.turnState?.audienceScore);
    if (!Number.isFinite(score) || score < 1) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    payload.turnState.roll = roll;
    const success = roll <= score;
    const field = (payload.boardState || []).find((entry) => entry.id === move.fieldId);
    if (success && field) {
      if (move.isResponse) {
        field.status = "contested";
        field.cards = [field.cards?.[0], move.card].filter(Boolean);
        payload.turnState.lightning = {
          fieldId: move.fieldId,
          openingTeam: getOpposingTeam(move.team),
          responseTeam: move.team
        };
        payload.turnState.responseRequired = null;
        payload.turnState.phase = "lightning";
        addSimulatorLog(payload, `Response success: roll ${roll} <= score ${score}. Lightning mode triggered.`);
      } else {
        field.status = move.team;
        field.cards = [move.card];
        payload.turnState.responseRequired = {
          fieldId: move.fieldId,
          team: getOpposingTeam(move.team)
        };
        addSimulatorLog(payload, `Success: roll ${roll} <= score ${score}. Response required in ${move.fieldId}.`);
      }
    } else if (field) {
      const discardPile = payload.discards?.[move.team] || [];
      discardPile.push(move.card);
      payload.discards[move.team] = discardPile;
      if (move.isResponse) {
        payload.turnState.responseRequired = null;
      }
      addSimulatorLog(payload, `Failure: roll ${roll} > score ${score}. Card discarded.`);
    }

    if (payload.turnState.phase !== "lightning") {
      payload.turnState.pendingMove = null;
      payload.turnState.phase = "decision";
      payload.ui.selectedCardId = "";
      payload.ui.selectedFieldId = payload.turnState.responseRequired?.fieldId || "";
      payload.ui.selectedPlayerId = "";
      payload.ui.selectedTeam = "";
      const currentTeam = payload.roundState?.activeTeam || "challenge";
      const nextTeam = getOpposingTeam(currentTeam);
      payload.roundState.activeTeam = nextTeam;
      if (currentTeam === "intervention" && !payload.turnState.responseRequired) {
        payload.roundState.number = (payload.roundState.number || 1) + 1;
        payload.wheelState = payload.wheelState || { enabled: true, lastOutcome: null };
        payload.wheelState.enabled = true;
      }
    }
  });
}

function handleSimulatorLightningOutcome(outcome) {
  updateSimulatorSession((payload) => {
    if (payload.turnState?.phase !== "lightning") return;
    const lightning = payload.turnState?.lightning;
    if (!lightning) return;
    const field = (payload.boardState || []).find((entry) => entry.id === lightning.fieldId);
    if (!field) return;

    if (outcome === "tie") {
      field.status = "contested";
      addSimulatorLog(payload, "Lightning mode resolved: tie. Field remains contested.");
    } else {
      field.status = outcome;
      field.cards = field.cards?.filter((card) => card && card.type === outcome) || field.cards || [];
      addSimulatorLog(payload, `Lightning mode resolved: ${outcome} wins.`);
    }

    payload.turnState.lightning = null;
    payload.turnState.responseRequired = null;
    payload.turnState.pendingMove = null;
    payload.turnState.phase = "decision";
    payload.ui.selectedCardId = "";
    payload.ui.selectedFieldId = "";
    payload.ui.selectedPlayerId = "";
    payload.ui.selectedTeam = "";

    const responseTeam = lightning.responseTeam;
    const nextTeam = lightning.openingTeam || getOpposingTeam(responseTeam);
    payload.roundState.activeTeam = nextTeam;
    if (responseTeam === "intervention") {
      payload.roundState.number = (payload.roundState.number || 1) + 1;
      payload.wheelState = payload.wheelState || { enabled: true, lastOutcome: null };
      payload.wheelState.enabled = true;
    }
  });
}

function buildSimulatorBoardFields(board) {
  const fields = [];
  const wedges = Array.isArray(board?.wedges) ? board.wedges : [];
  wedges.forEach((wedge, wedgeIndex) => {
    const buzzword = wedge?.buzzwordName || wedge?.buzzword || "";
    const arenas = [wedge?.arena1Name || "", wedge?.arena2Name || ""];
    arenas.forEach((arena, slotIndex) => {
      fields.push({
        id: `field-${wedgeIndex + 1}-${slotIndex + 1}`,
        wedgeIndex,
        slot: slotIndex + 1,
        buzzword,
        arena
      });
    });
  });
  return fields;
}

function buildSimulatorPayloadFromEdition(editionId, setupOptions = {}) {
  const edition = (state.editions || []).find((entry) => entry.id === editionId);
  if (!edition) return null;
  const board = findBoardById(edition.boardId);
  const challengeDeck = findDeckById(edition.challengeDeckId);
  const interventionDeck = findDeckById(edition.interventionDeckId);
  const wildcardDeck = findDeckById(edition.wildcardDeckId);
  if (!board || !challengeDeck || !interventionDeck || !wildcardDeck) return null;

  const boardCopy = JSON.parse(JSON.stringify(board));
  const wedgeCount = Number(boardCopy.size) || 0;
  const fieldCount = deriveFieldCountFromWedges(wedgeCount);
  const fields = buildSimulatorBoardFields(boardCopy);

  const teamMode = setupOptions.teamMode || "2v2";
  const manualEnabled = isManualSetup(teamMode);
  const standardProfile = getStandardSetupProfile(fieldCount, teamMode);
  const appliedProfile = manualEnabled
    ? {
      startCardsPerPlayer: Number(setupOptions.manualSetup?.startCardsPerPlayer) || 0,
      sharedCards: Number(setupOptions.manualSetup?.sharedCards) || 0,
      drawRule: setupOptions.manualSetup?.drawRule || "none"
    }
    : standardProfile || { startCardsPerPlayer: 0, sharedCards: 0, drawRule: "none" };

  const playersPerTeam = teamMode === "custom"
    ? {
      challenge: Number(setupOptions.customPlayers?.challenge) || 1,
      intervention: Number(setupOptions.customPlayers?.intervention) || 1
    }
    : {
      challenge: getPlayersPerTeam(teamMode) || 1,
      intervention: getPlayersPerTeam(teamMode) || 1
    };

  const challengeNames = parsePlayerNames(setupOptions.playerNames?.challenge, playersPerTeam.challenge, "Challenge");
  const interventionNames = parsePlayerNames(setupOptions.playerNames?.intervention, playersPerTeam.intervention, "Intervention");
  const players = [
    ...challengeNames.map((name, index) => ({ id: `challenge-${index + 1}`, name, team: "challenge" })),
    ...interventionNames.map((name, index) => ({ id: `intervention-${index + 1}`, name, team: "intervention" }))
  ];

  const hands = players.reduce((acc, player) => {
    acc[player.id] = [];
    return acc;
  }, {});

  const challengeCards = (challengeDeck.cardIds || []).map((id) => cardsById.get(id)).filter(Boolean);
  const interventionCards = (interventionDeck.cardIds || []).map((id) => cardsById.get(id)).filter(Boolean);
  const wildcardCards = (wildcardDeck.cardIds || []).map((id) => cardsById.get(id)).filter(Boolean);

  const distributionMode = setupOptions.distribution || "standard";
  const deckState = {
    challenge: applyDistributionMode(buildDeckInstances(challengeCards, "challenge"), distributionMode),
    intervention: applyDistributionMode(buildDeckInstances(interventionCards, "intervention"), distributionMode),
    wildcard: applyDistributionMode(buildDeckInstances(wildcardCards, "wildcard"), distributionMode)
  };

  const payload = {
    editionId: edition.id,
    editionTitle: edition.name || "Untitled Edition",
    teamNames: {
      challenge: edition.teamAName || "Challenge",
      intervention: edition.teamBName || "Intervention"
    },
    wedgeCount,
    fieldCount,
    board: boardCopy,
    boardFields: fields,
    challengeDeck: challengeCards,
    interventionDeck: interventionCards,
    wildcardDeck: wildcardCards,
    setupMode: manualEnabled ? "manual" : "standard",
    rulesProfile: {
      teamMode,
      handVisibility: setupOptions.handVisibility || "closed",
      distribution: setupOptions.distribution || "standard",
      startCardsPerPlayer: appliedProfile.startCardsPerPlayer,
      sharedCards: appliedProfile.sharedCards,
      drawRule: appliedProfile.drawRule,
      sharedReveal: appliedProfile.sharedReveal || null
    },
    players,
    sharedCards: [],
    hands,
    deckState,
    boardState: fields.map((field) => ({
      id: field.id,
      wedgeIndex: field.wedgeIndex,
      slot: field.slot,
      status: "unclaimed",
      cards: []
    })),
    scoreState: { challenge: 0, intervention: 0, contested: 0 },
    roundState: { number: 1, activeTeam: "challenge", phase: "decision" },
    turnState: {
      phase: "decision",
      pendingMove: null,
      audienceScore: null,
      audienceNote: "",
      roll: null,
      responseRequired: null,
      lightning: null
    },
    ui: {
      selectedCardId: "",
      selectedFieldId: "",
      selectedPlayerId: "",
      selectedTeam: ""
    },
    moveLog: [],
    wildcardState: { tokens: [], active: [] }
  };

  applyInitialDistribution(payload);
  payload.bonusState = {
    challenge: null,
    intervention: null
  };
  payload.wheelState = {
    enabled: true,
    lastOutcome: null
  };
  return payload;
}

function createSimulatorSession(payload) {
  const now = new Date().toISOString();
  return {
    id: `sim-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    editionId: payload.editionId,
    title: payload.editionTitle,
    payload
  };
}

function persistSimulatorSession(session) {
  const sessions = loadSimulatorSessions();
  const filtered = sessions.filter((entry) => entry.id !== session.id);
  const next = [session, ...filtered];
  saveSimulatorSessions(next);
  saveSimulatorCurrentSessionId(session.id);
  state.simulator.currentSessionId = session.id;
  return session;
}

function getCurrentSimulatorSession() {
  const sessionId = state.simulator.currentSessionId || loadSimulatorCurrentSessionId();
  if (!sessionId) return null;
  const sessions = loadSimulatorSessions();
  return sessions.find((entry) => entry.id === sessionId) || null;
}

function getPlayableEditions() {
  return (state.editions || [])
    .map((edition) => normalizeEditionRecord(edition))
    .filter((edition) => {
      const board = findBoardById(edition.boardId);
      const challengeDeck = findDeckById(edition.challengeDeckId);
      const interventionDeck = findDeckById(edition.interventionDeckId);
      const wildcardDeck = findDeckById(edition.wildcardDeckId);
      if (!board || !challengeDeck || !interventionDeck || !wildcardDeck) return false;
      const wedgeCount = Number(board.size) || 0;
      const challengeCount = (challengeDeck.cardIds || []).length;
      const interventionCount = (interventionDeck.cardIds || []).length;
      const wildcardCount = (wildcardDeck.cardIds || []).length;
      if (challengeCount < getDeckMinimum("challenge", wedgeCount)) return false;
      if (interventionCount < getDeckMinimum("intervention", wedgeCount)) return false;
      if (wildcardCount < getDeckMinimum("wildcard", wedgeCount)) return false;
      return true;
    })
    .sort((a, b) => {
      const aDate = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const bDate = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return bDate - aDate;
    });
}

function renderSimulatorWizard() {
  const emptyEl = document.getElementById("simulator-empty");
  const step1El = document.getElementById("simulator-step-1");
  const step2El = document.getElementById("simulator-step-2");
  const step3El = document.getElementById("simulator-step-3");
  const selectEl = document.getElementById("simulator-edition-select");
  const detailsEl = document.getElementById("simulator-edition-details");
  const previewEl = document.getElementById("simulator-board-preview");
  const sessionListEl = document.getElementById("simulator-session-list");
  const standardPlayersEl = document.getElementById("simulator-standard-players");
  const customPlayersEl = document.getElementById("simulator-custom-players");
  const manualSetupEl = document.getElementById("simulator-manual-setup");
  const profileSummaryEl = document.getElementById("simulator-profile-summary");
  const customChallengeInput = document.getElementById("simulator-custom-challenge");
  const customInterventionInput = document.getElementById("simulator-custom-intervention");
  const startCardsInput = document.getElementById("simulator-start-cards");
  const sharedCardsInput = document.getElementById("simulator-shared-cards");
  const drawRuleSelect = document.getElementById("simulator-draw-rule");
  const teamANamesInput = document.getElementById("simulator-team-a-names");
  const teamBNamesInput = document.getElementById("simulator-team-b-names");
  const startBtn = document.getElementById("simulator-start");
  const startStatus = document.getElementById("simulator-start-status");
  if (!emptyEl || !step1El || !step2El || !step3El || !selectEl || !detailsEl || !previewEl || !startBtn || !startStatus) return;

  const playable = getPlayableEditions();
  if (!playable.length) {
    emptyEl.textContent = "No playable editions available yet. Create one in Edition Builder first.";
    step1El.style.display = "none";
    step2El.style.display = "none";
    step3El.style.display = "none";
    if (customPlayersEl) customPlayersEl.style.display = "none";
    if (manualSetupEl) manualSetupEl.style.display = "none";
    if (standardPlayersEl) standardPlayersEl.innerHTML = "";
    if (profileSummaryEl) profileSummaryEl.innerHTML = "";
    selectEl.innerHTML = "";
    detailsEl.innerHTML = "";
    previewEl.innerHTML = "";
    startBtn.disabled = true;
    startStatus.textContent = "";
    if (sessionListEl) renderSimulatorSessionList(sessionListEl);
    return;
  }

  emptyEl.textContent = "";
  step1El.style.display = "flex";
  step2El.style.display = "flex";
  step3El.style.display = "flex";


  function getBuzzwordOwnership(payload) {
    const boardFields = payload.boardFields || [];
    const boardState = payload.boardState || [];
    const metaById = new Map(boardFields.map((field) => [field.id, field]));
    const byBuzzword = {};

    boardState.forEach((field) => {
      const meta = metaById.get(field.id) || {};
      const buzzword = meta.buzzword || "";
      if (!buzzword) return;
      byBuzzword[buzzword] = byBuzzword[buzzword] || [];
      byBuzzword[buzzword].push(field);
    });

    const owned = {
      challenge: [],
      intervention: []
    };

    Object.entries(byBuzzword).forEach(([buzzword, fields]) => {
      if (fields.length < 2) return;
      const challengeOwned = fields.every((field) => field.status === "challenge");
      const interventionOwned = fields.every((field) => field.status === "intervention");
      if (challengeOwned) owned.challenge.push(buzzword);
      if (interventionOwned) owned.intervention.push(buzzword);
    });

    return owned;
  }
  const selectedId = state.simulator?.selectedEditionId || playable[0].id;
  const selected = playable.find((edition) => edition.id === selectedId) || playable[0];
  state.simulator.selectedEditionId = selected.id;

  renderEditionSelect(
    selectEl,
    playable,
    selected.id,
    "Select a playable edition",
    "No playable editions available yet.",
    (item) => item.name || "Untitled Edition",
    (event) => {
      state.simulator.selectedEditionId = event.target.value;
      renderSimulatorWizard();
    }
  );

  const board = findBoardById(selected.boardId);
  const challengeDeck = findDeckById(selected.challengeDeckId);
  const interventionDeck = findDeckById(selected.interventionDeckId);
  const wildcardDeck = findDeckById(selected.wildcardDeckId);
  const wedgeCount = Number(board?.size) || 0;
  const fieldCount = deriveFieldCountFromWedges(wedgeCount);
  const teamA = selected.teamAName || "Team A";
  const teamB = selected.teamBName || "Team B";

  detailsEl.innerHTML = "";
  [
    `Edition: ${selected.name || "Untitled Edition"}`,
    `Teams: ${teamA} vs ${teamB}`,
    `Wedges: ${wedgeCount || "-"}`,
    `Fields: ${fieldCount || "-"}`,
    `Challenge deck: ${challengeDeck?.cardIds?.length || 0} cards`,
    `Intervention deck: ${interventionDeck?.cardIds?.length || 0} cards`,
    `Wildcard deck: ${wildcardDeck?.cardIds?.length || 0} cards`
  ].forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    detailsEl.appendChild(p);
  });

  previewEl.innerHTML = "";
  if (board) {
    renderBoardPreviewInto(previewEl, board, { readonly: true });
  } else {
    const placeholder = document.createElement("p");
    placeholder.className = "muted";
    placeholder.textContent = "Board preview unavailable.";
    previewEl.appendChild(placeholder);
  }

  if (sessionListEl) renderSimulatorSessionList(sessionListEl);

  const teamMode = state.simulator.teamMode || "2v2";
  const manualEnabled = isManualSetup(teamMode);
  const playersPerTeam = getPlayersPerTeam(teamMode);
  const standardProfile = getStandardSetupProfile(fieldCount, teamMode);

  Array.from(document.querySelectorAll(".simulator-mode")).forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.mode === teamMode);
  });

  if (standardPlayersEl) {
    standardPlayersEl.innerHTML = "";
    const lines = [];
    if (playersPerTeam) lines.push(`Players per team: ${playersPerTeam}`);
    if (standardProfile) {
      lines.push(`Start cards per player: ${standardProfile.startCardsPerPlayer}`);
      lines.push(`Shared cards: ${standardProfile.sharedCards}`);
      lines.push(`Draw rule: ${SIMULATOR_DRAW_RULE_LABELS[standardProfile.drawRule] || "None"}`);
      if (standardProfile.sharedReveal) lines.push(standardProfile.sharedReveal);
    } else if (!manualEnabled) {
      lines.push("No standard profile found for this setup.");
    }
    lines.forEach((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      standardPlayersEl.appendChild(p);
    });
  }

  if (customPlayersEl) {
    customPlayersEl.style.display = teamMode === "custom" ? "block" : "none";
  }

  if (manualSetupEl) {
    manualSetupEl.style.display = manualEnabled ? "block" : "none";
  }

  if (customChallengeInput && document.activeElement !== customChallengeInput) {
    customChallengeInput.value = String(state.simulator.customPlayers.challenge || "");
  }
  if (customInterventionInput && document.activeElement !== customInterventionInput) {
    customInterventionInput.value = String(state.simulator.customPlayers.intervention || "");
  }

  if (startCardsInput && document.activeElement !== startCardsInput) {
    startCardsInput.value = String(state.simulator.manualSetup.startCardsPerPlayer ?? "");
  }
  if (sharedCardsInput && document.activeElement !== sharedCardsInput) {
    sharedCardsInput.value = String(state.simulator.manualSetup.sharedCards ?? "");
  }
  if (drawRuleSelect && document.activeElement !== drawRuleSelect) {
    drawRuleSelect.value = state.simulator.manualSetup.drawRule || "none";
  }

  if (teamANamesInput && document.activeElement !== teamANamesInput) {
    teamANamesInput.value = state.simulator.playerNames.challenge || "";
  }
  if (teamBNamesInput && document.activeElement !== teamBNamesInput) {
    teamBNamesInput.value = state.simulator.playerNames.intervention || "";
  }

  Array.from(document.querySelectorAll(".simulator-hand")).forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.hand === state.simulator.handVisibility);
  });
  Array.from(document.querySelectorAll(".simulator-distribution")).forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.distribution === state.simulator.distribution);
  });

  if (profileSummaryEl) {
    profileSummaryEl.innerHTML = "";
    const summaryLines = [];
    if (manualEnabled) {
      summaryLines.push("Manual setup mode is active.");
      summaryLines.push(`Start cards per player: ${state.simulator.manualSetup.startCardsPerPlayer}`);
      summaryLines.push(`Shared cards: ${state.simulator.manualSetup.sharedCards}`);
      summaryLines.push(`Draw rule: ${SIMULATOR_DRAW_RULE_LABELS[state.simulator.manualSetup.drawRule] || "None"}`);
    } else if (standardProfile) {
      summaryLines.push("Standard profile applied.");
      summaryLines.push(`Start cards per player: ${standardProfile.startCardsPerPlayer}`);
      summaryLines.push(`Shared cards: ${standardProfile.sharedCards}`);
      summaryLines.push(`Draw rule: ${SIMULATOR_DRAW_RULE_LABELS[standardProfile.drawRule] || "None"}`);
      if (standardProfile.sharedReveal) summaryLines.push(standardProfile.sharedReveal);
    }
    summaryLines.push(`Hand visibility: ${state.simulator.handVisibility === "open" ? "Open hand" : "Closed hand"}`);
    summaryLines.push(`Distribution: ${state.simulator.distribution === "random" ? "Fully random" : state.simulator.distribution === "semi" ? "Semi-curated" : "Standard"}`);
    summaryLines.forEach((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      profileSummaryEl.appendChild(p);
    });
  }

  const validation = getSimulatorValidation(selected, fieldCount, teamMode, state.simulator.manualSetup, state.simulator.customPlayers);
  startBtn.disabled = !validation.valid;
  startStatus.textContent = validation.message;
}

function renderSimulatorScreen(session) {
  const titleEl = document.getElementById("simulator-screen-title");
  const subtitleEl = document.getElementById("simulator-screen-subtitle");
  const roundEl = document.getElementById("simulator-round");
  const activeEl = document.getElementById("simulator-active-team");
  const boardEl = document.getElementById("simulator-board-area");
  const challengeRoster = document.getElementById("simulator-challenge-roster");
  const interventionRoster = document.getElementById("simulator-intervention-roster");
  const handChallenge = document.getElementById("simulator-hand-challenge");
  const handIntervention = document.getElementById("simulator-hand-intervention");
  const sharedCardsEl = document.getElementById("simulator-shared-cards-zone");
  const discardChallenge = document.getElementById("simulator-discard-challenge");
  const discardIntervention = document.getElementById("simulator-discard-intervention");
  const moveLogEl = document.getElementById("simulator-move-log");
  const scoreEl = document.getElementById("simulator-score-summary");
  const turnPhaseEl = document.getElementById("simulator-turn-phase");
  const selectedCardEl = document.getElementById("simulator-selected-card");
  const selectedFieldEl = document.getElementById("simulator-selected-field");
  const rollValueEl = document.getElementById("simulator-roll-value");
  const playBtn = document.getElementById("simulator-play-card");
  const nextBtn = document.getElementById("simulator-next-phase");
  const audienceScoreInput = document.getElementById("simulator-audience-score");
  const audienceNoteInput = document.getElementById("simulator-audience-note");
  const responseHintEl = document.getElementById("simulator-response-hint");
  const lightningEl = document.getElementById("simulator-lightning");
  const lightningChallenge = document.getElementById("simulator-lightning-challenge");
  const lightningIntervention = document.getElementById("simulator-lightning-intervention");
  const lightningTie = document.getElementById("simulator-lightning-tie");
  const bonusPanel = document.getElementById("simulator-bonus-panel");
  const wheelTrigger = document.getElementById("simulator-wheel-trigger");
  const wheelButtons = [
    document.getElementById("simulator-wheel-challenge"),
    document.getElementById("simulator-wheel-intervention"),
    document.getElementById("simulator-wheel-coopt"),
    document.getElementById("simulator-wheel-trojan"),
    document.getElementById("simulator-wheel-wildcard"),
    document.getElementById("simulator-wheel-scenario")
  ];
  if (!titleEl || !subtitleEl || !roundEl || !activeEl || !boardEl) return;

  const payload = session.payload || {};
  titleEl.textContent = payload.editionTitle || "Untitled Edition";
  subtitleEl.textContent = `${payload.teamNames?.challenge || "Challenge"} vs ${payload.teamNames?.intervention || "Intervention"}`;
  roundEl.textContent = payload.roundState?.number || 1;
  activeEl.textContent = payload.roundState?.activeTeam || "challenge";

  if (boardEl) {
    renderSimulatorBoardZones(boardEl, payload);
  }

  const players = payload.players || [];
  const challengePlayers = players.filter((p) => p.team === "challenge");
  const interventionPlayers = players.filter((p) => p.team === "intervention");

  if (challengeRoster) {
    challengeRoster.innerHTML = challengePlayers.length ? "" : "No players yet.";
    challengePlayers.forEach((player) => {
      const p = document.createElement("p");
      p.textContent = player.name;
      challengeRoster.appendChild(p);
    });
  }

  if (interventionRoster) {
    interventionRoster.innerHTML = interventionPlayers.length ? "" : "No players yet.";
    interventionPlayers.forEach((player) => {
      const p = document.createElement("p");
      p.textContent = player.name;
      interventionRoster.appendChild(p);
    });
  }

  if (handChallenge) {
    renderSimulatorHand(handChallenge, payload, "challenge");
  }
  if (handIntervention) {
    renderSimulatorHand(handIntervention, payload, "intervention");
  }
  if (sharedCardsEl) {
    renderSimulatorCardList(sharedCardsEl, payload.sharedCards || [], payload.rulesProfile?.handVisibility || "closed");
  }
  if (discardChallenge) {
    renderSimulatorCardList(discardChallenge, payload.discards?.challenge || [], "open");
  }
  if (discardIntervention) {
    renderSimulatorCardList(discardIntervention, payload.discards?.intervention || [], "open");
  }

  if (moveLogEl) {
    renderSimulatorMoveLog(moveLogEl, payload.moveLog || []);
  }
  if (scoreEl) {
    const scored = calculateSimulatorScore(payload);
    scoreEl.textContent = `Challenge ${scored.challenge} · Intervention ${scored.intervention} · Contested ${scored.contested}`;
  }

  if (turnPhaseEl) turnPhaseEl.textContent = payload.turnState?.phase || "decision";
  if (selectedCardEl) {
    const selectedCard = findCardInstance(payload, payload.ui?.selectedCardId);
    selectedCardEl.textContent = selectedCard ? (selectedCard.title || "Selected card") : "None";
  }
  if (selectedFieldEl) {
    const field = (payload.boardState || []).find((entry) => entry.id === payload.ui?.selectedFieldId);
    const meta = (payload.boardFields || []).find((entry) => entry.id === payload.ui?.selectedFieldId);
    selectedFieldEl.textContent = field ? `${field.id}${meta?.arena ? ` (${meta.arena})` : ""}` : "None";
  }
  if (rollValueEl) rollValueEl.textContent = payload.turnState?.roll ?? "-";
  if (audienceScoreInput && document.activeElement !== audienceScoreInput) {
    audienceScoreInput.value = payload.turnState?.audienceScore ?? "";
  }
  if (audienceNoteInput && document.activeElement !== audienceNoteInput) {
    audienceNoteInput.value = payload.turnState?.audienceNote || "";
  }

  if (playBtn) {
    const canPlay = payload.turnState?.phase === "decision" && payload.ui?.selectedCardId && payload.ui?.selectedFieldId;
    playBtn.disabled = !canPlay;
  }
  if (nextBtn) {
    const canAdvance = payload.turnState?.pendingMove && ["performance", "audience", "note"].includes(payload.turnState?.phase);
    nextBtn.disabled = !canAdvance;
  }

  if (responseHintEl) {
    const response = payload.turnState?.responseRequired;
    responseHintEl.textContent = response
      ? `Response required in ${response.fieldId} by ${response.team}.`
      : "";
  }

  if (lightningEl) {
    const active = payload.turnState?.phase === "lightning";
    lightningEl.classList.toggle("active", active);
  }
  if (lightningChallenge) lightningChallenge.disabled = payload.turnState?.phase !== "lightning";
  if (lightningIntervention) lightningIntervention.disabled = payload.turnState?.phase !== "lightning";
  if (lightningTie) lightningTie.disabled = payload.turnState?.phase !== "lightning";

  if (bonusPanel) {
    renderSimulatorBonusPanel(bonusPanel, payload);
  }

  const wheelEnabled = payload.wheelState?.enabled !== false;
  if (wheelTrigger) wheelTrigger.disabled = !wheelEnabled;
  wheelButtons.forEach((btn) => {
    if (btn) btn.disabled = !wheelEnabled;
  });
}

function renderSimulatorModule() {
  const setupEl = document.getElementById("simulator-setup");
  const screenEl = document.getElementById("simulator-screen");
  const session = getCurrentSimulatorSession();
  if (session && screenEl && setupEl) {
    setupEl.classList.add("hidden");
    screenEl.classList.remove("hidden");
    renderSimulatorScreen(session);
    return;
  }

  if (setupEl) setupEl.classList.remove("hidden");
  if (screenEl) screenEl.classList.add("hidden");
  renderSimulatorWizard();
}

function updateHeader(sectionId) {
  const content = moduleDescriptions[sectionId] || moduleDescriptions.default;
  if (moduleTitleEl) moduleTitleEl.textContent = content.title;
  if (moduleDescEl) moduleDescEl.textContent = content.description;
}

function setActiveSection(sectionId) {
  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === sectionId);
  });
  sections.forEach((section) => {
    section.classList.toggle("active", section.id === `section-${sectionId}`);
  });
  updateHeader(sectionId);
}

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => setActiveSection(btn.dataset.section));
});

const dashboardNavLinks = Array.from(document.querySelectorAll(".dashboard-nav-link"));
dashboardNavLinks.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.targetSection;
    if (!target) return;
    setActiveSection(target);
  });
});

const dbModeToggles = Array.from(document.querySelectorAll(".db-mode-toggle"));
const dbSearchInput = document.getElementById("db-search");
const dbBuzzwordFilter = document.getElementById("db-buzzword-filter");
const dbArenaFilter = document.getElementById("db-arena-filter");
const cardGalleryTabs = Array.from(document.querySelectorAll(".card-gallery-tab"));

cardGalleryTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.cgFilter || "all";
    state.cardGalleryFilter = filter;
    renderCardGallery();
  });
});

dbModeToggles.forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextMode = btn.dataset.dbMode;
    if (!nextMode || nextMode === discursiveState.mode) return;
    discursiveState.mode = nextMode;
    dbModeToggles.forEach((item) => item.classList.toggle("is-active", item.dataset.dbMode === nextMode));
    renderDiscursiveBattleground();
  });
});

dbSearchInput?.addEventListener("input", (event) => {
  discursiveState.search = event.target.value || "";
  renderDiscursiveBattleground();
});

dbBuzzwordFilter?.addEventListener("change", (event) => {
  discursiveState.buzzwordFilter = event.target.value || "all";
  renderDiscursiveBattleground();
});

dbArenaFilter?.addEventListener("change", (event) => {
  discursiveState.arenaFilter = event.target.value || "all";
  renderDiscursiveBattleground();
});

// Private filter controls
const filterButtons = document.querySelectorAll(".user-gallery-filter");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    state.privateFilter = btn.dataset.filter;
    renderPrivate();
  });
});

editionFilterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    editionFilterButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    state.editionGalleryFilter = btn.dataset.filter || "all";
    renderEditionGallery();
  });
});

// Modal
const modal = document.getElementById("card-modal");
const modalImage = document.getElementById("modal-image");
const modalTitle = document.getElementById("modal-title");
const modalText = document.getElementById("modal-text");
const modalId = document.getElementById("modal-id");
const modalTags = document.getElementById("modal-tags");
const modalAuthor = document.getElementById("modal-author");
const modalEdition = document.getElementById("modal-edition");
const modalSource = document.getElementById("modal-source");
const modalPrivateBtn = document.getElementById("modal-private");
const modalArtwork = document.getElementById("modal-artwork");
const modalSupporter = document.getElementById("modal-supporter");
const modalCreated = document.getElementById("modal-created");
const modalStats = document.getElementById("modal-stats");
const modalEffectBlock = document.getElementById("modal-effect-block");
const modalEffect = document.getElementById("modal-effect");
const modalRelated = document.getElementById("modal-related");
const modalRelatedBlock = document.getElementById("modal-related-block");
const modalTagsBlock = document.getElementById("modal-tags-block");
const modalDocUses = document.getElementById("modal-doc-uses");
const modalDocUsesList = document.getElementById("modal-doc-uses-list");
const modalVariantPrev = document.getElementById("modal-variant-prev");
const modalVariantNext = document.getElementById("modal-variant-next");
const modalVariantIndicator = document.getElementById("modal-variant-indicator");
const modalTypePill = document.getElementById("modal-type-pill");
const deckModal = document.getElementById("deck-modal");
const deckModalId = document.getElementById("deck-modal-id");
const deckModalTitle = document.getElementById("deck-modal-title");
const deckModalType = document.getElementById("deck-modal-type");
const deckModalMeta = document.getElementById("deck-modal-meta");
const deckModalList = document.getElementById("deck-modal-list");
const deckModalLoad = document.getElementById("deck-modal-load");
const deckModalExport = document.getElementById("deck-modal-export");
const editionExportModal = document.getElementById("edition-export-modal");
const boardExportModal = document.getElementById("board-export-modal");
const editionGalleryGrid = document.getElementById("edition-gallery-grid");
const editionDetailModal = document.getElementById("edition-detail-modal");
const editionDetailPreview = document.getElementById("edition-detail-preview");
const editionDetailKind = document.getElementById("edition-detail-kind");
const editionDetailTitle = document.getElementById("edition-detail-title");
const editionDetailDescription = document.getElementById("edition-detail-description");
const editionDetailContextBlock = document.getElementById("edition-detail-context-block");
const editionDetailContext = document.getElementById("edition-detail-context");
const editionDetailStats = document.getElementById("edition-detail-stats");
const editionDetailNotesBlock = document.getElementById("edition-detail-notes-block");
const editionDetailNotes = document.getElementById("edition-detail-notes");
const editionDetailBoardImage = document.getElementById("edition-detail-board-image");
const editionDetailEventImage = document.getElementById("edition-detail-event-image");
const editionDetailImages = document.getElementById("edition-detail-images");
const editionDetailOpen = document.getElementById("edition-detail-open");
const editionDetailSaveBoard = document.getElementById("edition-detail-save-board");
const editionDetailSaveChallenge = document.getElementById("edition-detail-save-challenge");
const editionDetailSaveIntervention = document.getElementById("edition-detail-save-intervention");
const editionDetailSaveWildcard = document.getElementById("edition-detail-save-wildcard");
const daoThemeList = document.getElementById("dao-theme-list");
const daoPlayerSummary = document.getElementById("dao-player-summary");
const daoActivityList = document.getElementById("dao-activity-list");
const daoVoteRemaining = document.getElementById("dao-vote-remaining");
const daoPlayerRemaining = document.getElementById("dao-player-remaining");
const daoPlayerList = document.getElementById("dao-player-list");
const daoPendingList = document.getElementById("dao-pending-list");
const daoNominationForm = document.getElementById("dao-nomination-form");
const daoNominationStatus = document.getElementById("dao-nomination-status");
const daoNominationError = document.getElementById("dao-nomination-error");
const daoNominationList = document.getElementById("dao-nomination-list");
const daoSupportRemaining = document.getElementById("dao-support-remaining");
const daoTreasuryStats = document.getElementById("dao-treasury-stats");
const daoProposalList = document.getElementById("dao-proposal-list");
const daoLastMonthList = document.getElementById("dao-last-month-list");

function renderModalSources(container, card) {
  if (!container) return;
  container.innerHTML = "";
  const sources = normalizeSourceReferences(card);
  if (!sources.length) {
    container.textContent = "Not provided";
    return;
  }

  sources.forEach(({ title, url }) => {
    const item = document.createElement("div");
    item.className = "source-item";
    if (url) {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = title;
      link.className = "source-link";
      item.appendChild(link);
    } else {
      const text = document.createElement("span");
      text.textContent = title;
      item.appendChild(text);
    }
    container.appendChild(item);
  });
}

const DOCUMENTED_USE_FIELDS = {
  "challenge-03": "Happiness",
  "challenge-04": "Happiness",
  "challenge-10": "Time Bank",
  "challenge-13": "Co-Ownership",
  "challenge-16": "Universal Basic Something",
  "challenge-18": "Skill Sharing Platform",
  "intervention-05": "Doughnut Economics",
  "intervention-06": "Ecovillage",
  "intervention-07": "Skill Sharing Platform",
  "intervention-14": "Balanced Job Complex",
  "intervention-20": "Universal Basic Something",
  "intervention-25": "Participatory Budgeting",
  "intervention-26": "Time Bank"
};

function getDocumentedUseField(cardId, entry) {
  return entry?.subPlayingField || DOCUMENTED_USE_FIELDS[cardId] || null;
}

function renderDocumentedUses(card) {
  if (!modalDocUses || !modalDocUsesList) return;
  const entries = Array.isArray(card.documentedUses) ? sortDocumentedUses(card.documentedUses).filter(Boolean) : [];
  const hasEntries = entries.length > 0;
  modalDocUses.style.display = hasEntries ? "flex" : "none";
  modalDocUsesList.innerHTML = "";
  if (!hasEntries) return;

  entries.forEach((entry) => {
    const wrapper = document.createElement("article");
    wrapper.className = "docuse-entry";

    const top = document.createElement("div");
    top.className = "docuse-top";

    const context = document.createElement("p");
    context.className = "docuse-context";
    context.textContent = entry.context || "Documented use";
    top.appendChild(context);

    if (entry.score) {
      const score = document.createElement("span");
      score.className = "docuse-score";
      score.textContent = `Peerticipant score: ${entry.score}`;
      top.appendChild(score);
    }

    wrapper.appendChild(top);

  const metaParts = [];
  const playingField = getDocumentedUseField(card.id, entry);
  if (playingField) metaParts.push(playingField);
    if (entry.playedBy) metaParts.push(entry.playedBy);
    if (entry.team) metaParts.push(entry.team);

    if (metaParts.length || entry.watchUrl || entry.watchLabel) {
      const metaRow = document.createElement("div");
      metaRow.className = "docuse-meta";

      if (metaParts.length) {
        metaRow.appendChild(document.createTextNode(metaParts.join(" · ")));
      }

      if (entry.watchUrl) {
        if (metaParts.length) metaRow.appendChild(document.createTextNode(" · "));
        const link = document.createElement("a");
        link.href = entry.watchUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "docuse-link";
        link.textContent = entry.watchLabel || "Watch moment";
        metaRow.appendChild(link);
      } else if (entry.watchLabel) {
        if (metaParts.length) metaRow.appendChild(document.createTextNode(" · "));
        metaRow.appendChild(document.createTextNode(entry.watchLabel));
      }

      wrapper.appendChild(metaRow);
    }

    if (entry.quote) {
      const quote = document.createElement("p");
      quote.className = "docuse-quote";
      quote.textContent = `"${entry.quote}"`;
      wrapper.appendChild(quote);
    }

    modalDocUsesList.appendChild(wrapper);
  });
}

function openModal(cardId) {
  const card = cardsById.get(cardId);
  if (!card) return;
  activeCardId = cardId;

  const variants = Array.isArray(card.visualVariants) && card.visualVariants.length ? card.visualVariants : [getCardImage(card)];
  modalVariantImages = variants;
  modalVariantIndex = 0;
  updateModalVariantDisplay();

  if (modalTypePill) {
    const normalizedType = normalizeType(card.type);
    modalTypePill.textContent = formatTypeLabel(normalizedType);
    modalTypePill.className = `badge ${normalizedType}`;
  }

  modalTitle.textContent = card.title || "Untitled card";
  modalText.textContent = card.text || "";
  modalId.textContent = card.id;
  modalAuthor.textContent = card.author || "Not provided";
  if (modalEdition) modalEdition.textContent = card.edition || "Not provided";
  renderModalSources(modalSource, card);
  modalArtwork.textContent = card.artworkAuthor || "Not provided";
  modalSupporter.textContent = card.supporter || "Not provided";
  modalCreated.textContent = card.createdAt ? new Date(card.createdAt).toLocaleDateString() : "Not provided";

  if (modalEffectBlock && modalEffect) {
    const hasEffect = card.type === "wildcard" && Boolean(card.inGameEffect);
    modalEffectBlock.style.display = hasEffect ? "block" : "none";
    modalEffect.textContent = hasEffect ? card.inGameEffect : "";
  }

  modalTags.innerHTML = "";
  const hasTags = card.tags && card.tags.length;
  if (modalTagsBlock) modalTagsBlock.style.display = hasTags ? "flex" : "none";
  if (hasTags) {
    card.tags.forEach((tag) => {
      const tagEl = document.createElement("span");
      tagEl.className = "tag";
      tagEl.textContent = tag;
      modalTags.appendChild(tagEl);
    });
  } else {
    modalTags.innerHTML = "";
  }

  const hasRelated = Array.isArray(card.relatedMaterials) && card.relatedMaterials.length;
  if (modalRelatedBlock) modalRelatedBlock.style.display = hasRelated ? "flex" : "none";
  if (hasRelated) {
    modalRelated.innerHTML = "";
    card.relatedMaterials.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      modalRelated.appendChild(li);
    });
  } else {
    modalRelated.innerHTML = "";
  }

  renderDocumentedUses(card);

  const documentedScores = Array.isArray(card.documentedUses)
    ? card.documentedUses
      .map((use) => use?.score)
      .filter((score) => typeof score === "number")
    : [];
  const averageDocumentedScore = documentedScores.length
    ? documentedScores.reduce((total, value) => total + value, 0) / documentedScores.length
    : null;
  const formatScore = (value) => (Number.isInteger(value) ? `${value}` : `${value.toFixed(1)}`);
  const score = typeof averageDocumentedScore === "number"
    ? formatScore(averageDocumentedScore)
    : typeof card.audienceScore === "number"
      ? formatScore(card.audienceScore)
      : "N/A";
  modalStats.textContent = score;

  updateModalButtons(cardId);
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
  activeCardId = null;
}

function updateModalVariantDisplay() {
  if (!modalImage) return;
  const total = modalVariantImages.length || 1;
  modalVariantIndex = Math.max(0, Math.min(modalVariantIndex, total - 1));
  modalImage.src = modalVariantImages[modalVariantIndex];
  modalImage.alt = modalTitle?.textContent || "Card detail";
  if (modalVariantIndicator) {
    modalVariantIndicator.textContent = total > 1 ? `${modalVariantIndex + 1}/${total}` : "";
    modalVariantIndicator.hidden = total <= 1;
  }
  if (modalVariantPrev) modalVariantPrev.hidden = total <= 1;
  if (modalVariantNext) modalVariantNext.hidden = total <= 1;
}

function updateModalButtons(cardId) {
  if (!cardId) return;
  const inPrivate = isInPrivate(cardId);
  if (modalPrivateBtn) {
    modalPrivateBtn.textContent = inPrivate ? "● Saved" : "○ Save";
    modalPrivateBtn.classList.toggle("is-active", inPrivate);
  }

}

modal.querySelector(".modal-close").addEventListener("click", closeModal);
modal.querySelector(".modal-backdrop").addEventListener("click", closeModal);

modalPrivateBtn.addEventListener("click", () => {
  if (!activeCardId) return;
  togglePrivate(activeCardId);
});

modalVariantPrev?.addEventListener("click", () => {
  if (modalVariantImages.length <= 1) return;
  modalVariantIndex = (modalVariantIndex - 1 + modalVariantImages.length) % modalVariantImages.length;
  updateModalVariantDisplay();
});

modalVariantNext?.addEventListener("click", () => {
  if (modalVariantImages.length <= 1) return;
  modalVariantIndex = (modalVariantIndex + 1) % modalVariantImages.length;
  updateModalVariantDisplay();
});

function closeDeckModal() {
  if (!deckModal) return;
  deckModal.classList.add("hidden");
  deckModal.dataset.deckId = "";
}

function openDeckModal(deckId) {
  if (!deckModal) return;
  const deck = state.decks.find((d) => d.id === deckId);
  if (!deck) return;
  deckModal.dataset.deckId = deck.id;
  deckModalId.textContent = deck.id;
  deckModalTitle.textContent = deck.name || "Untitled Deck";
  deckModalType.textContent = deck.type;
  deckModalType.className = `badge ${deck.type}`;
  const cardCount = (deck.cardIds || []).length;
  const created = deck.createdAt ? new Date(deck.createdAt).toLocaleDateString() : null;
  const updated = deck.updatedAt ? new Date(deck.updatedAt).toLocaleDateString() : null;
  const metaParts = [`Board ${deck.boardSize}`, `${cardCount} cards`];
  if (created) metaParts.push(`Created ${created}`);
  if (updated) metaParts.push(`Updated ${updated}`);
  deckModalMeta.textContent = metaParts.join(" · ");

  if (deckModalList) {
    deckModalList.innerHTML = "";
    if (!deck.cardIds || !deck.cardIds.length) {
      const empty = document.createElement("li");
      empty.textContent = "No cards in this deck.";
      deckModalList.appendChild(empty);
    } else {
      deck.cardIds.forEach((id) => {
        const card = cardsById.get(id);
        const li = document.createElement("li");
        li.textContent = card ? card.title || card.id : id;
        deckModalList.appendChild(li);
      });
    }
  }

  deckModal.classList.remove("hidden");
}

deckModal?.querySelector(".modal-close")?.addEventListener("click", closeDeckModal);
deckModal?.querySelector(".modal-backdrop")?.addEventListener("click", closeDeckModal);

deckModalLoad?.addEventListener("click", () => {
  const deckId = deckModal?.dataset.deckId;
  if (!deckId) return;
  loadDeckIntoEditor(deckId);
  setActiveSection("deck");
  closeDeckModal();
});

deckModalExport?.addEventListener("click", async () => {
  const deckId = deckModal?.dataset.deckId;
  if (!deckId) return;
  const deck = state.decks.find((d) => d.id === deckId);
  if (!deck) return;
  deckModalExport.disabled = true;
  deckModalExport.textContent = "Exporting...";
  try {
    await exportDeckToPdf(deck);
  } finally {
    deckModalExport.disabled = false;
    deckModalExport.textContent = "Export PDF";
  }
});

editionDetailModal?.querySelector(".modal-close")?.addEventListener("click", closeEditionDetailModal);
editionDetailModal?.querySelector(".modal-backdrop")?.addEventListener("click", closeEditionDetailModal);
editionDetailOpen?.addEventListener("click", () => {
  if (!activeEditionDetail) return;
  if (activeEditionDetail.editionKind === "historical") {
    createPlayableEditionFromSession(activeEditionDetail);
    return;
  }
  setActiveEdition(activeEditionDetail);
  setActiveSection("edition");
  closeEditionDetailModal();
});

editionDetailSaveBoard?.addEventListener("click", () => {
  if (!activeEditionDetail || activeEditionDetail.editionKind !== "historical") return;
  saveDerivedBoardForSession(activeEditionDetail);
  openEditionDetail(activeEditionDetail);
});

editionDetailSaveChallenge?.addEventListener("click", () => {
  if (!activeEditionDetail || activeEditionDetail.editionKind !== "historical") return;
  const byType = getSessionCardIdsByType(activeEditionDetail);
  saveDerivedDeckForSession(activeEditionDetail, "challenge", byType.challenge);
  openEditionDetail(activeEditionDetail);
});

editionDetailSaveIntervention?.addEventListener("click", () => {
  if (!activeEditionDetail || activeEditionDetail.editionKind !== "historical") return;
  const byType = getSessionCardIdsByType(activeEditionDetail);
  saveDerivedDeckForSession(activeEditionDetail, "intervention", byType.intervention);
  openEditionDetail(activeEditionDetail);
});

editionDetailSaveWildcard?.addEventListener("click", () => {
  if (!activeEditionDetail || activeEditionDetail.editionKind !== "historical") return;
  const byType = getSessionCardIdsByType(activeEditionDetail);
  saveDerivedDeckForSession(activeEditionDetail, "wildcard", byType.wildcard);
  openEditionDetail(activeEditionDetail);
});

editionExportModal?.querySelector(".modal-close")?.addEventListener("click", () => {
  editionExportModal.classList.add("hidden");
});
editionExportModal?.querySelector(".modal-backdrop")?.addEventListener("click", () => {
  editionExportModal.classList.add("hidden");
});
boardExportModal?.querySelector(".modal-close")?.addEventListener("click", () => {
  boardExportModal.classList.add("hidden");
});
boardExportModal?.querySelector(".modal-backdrop")?.addEventListener("click", () => {
  boardExportModal.classList.add("hidden");
});

// Card Maker
const cardMakerForm = document.getElementById("card-maker-form");
const cardTypeInput = document.getElementById("card-type");
const cardTitleInput = document.getElementById("card-title");
const cardTextInput = document.getElementById("card-text");
const cardTagsInput = document.getElementById("card-tags");
const cardTagHelper = document.getElementById("card-tag-helper");
const cardSelectedTagsEl = document.getElementById("card-selected-tags");
const cardSuggestedTagsEl = document.getElementById("card-suggested-tags");
const cardCustomTagInput = document.getElementById("card-custom-tag");
const cardAddTagBtn = document.getElementById("card-add-tag");
const cardAuthorInput = document.getElementById("card-author");
const cardSourceInput = document.getElementById("card-source");
const cardMakerError = document.getElementById("card-maker-error");
const cardMakerStatus = document.getElementById("card-maker-status");
const cardMakerMode = document.getElementById("card-maker-mode");
const saveCardBtn = document.getElementById("save-card");
const shareModal = document.getElementById("share-modal");
const shareModalTitle = document.getElementById("share-modal-title");
const shareModalClose = shareModal?.querySelector(".modal-close");
const shareModalDescription = document.getElementById("share-modal-description");
const shareOptions = Array.from(document.querySelectorAll(".share-option"));

let pendingCardDraft = null;
let pendingEditionDraft = null;
let pendingShareTarget = "card";
let editingCardId = null;
let cardMakerSelectedTags = [];

const previewCanvas = document.getElementById("preview-canvas");

function getTemplateForType(type) {
  return TEMPLATE_PATHS[type] || TEMPLATE_PATHS.challenge;
}

function parseTags(value) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function dedupeCardMakerTags(tags = []) {
  const seen = new Set();
  const unique = [];
  tags.forEach((tag) => {
    const trimmed = (tag || "").trim();
    const normalized = normalizeTag(trimmed);
    if (!trimmed || seen.has(normalized)) return;
    seen.add(normalized);
    unique.push(trimmed);
  });
  return unique;
}

function syncCardMakerTagsInput() {
  if (!cardTagsInput) return;
  cardTagsInput.value = cardMakerSelectedTags.join(", ");
}

function setCardMakerSelectedTags(tags = []) {
  cardMakerSelectedTags = dedupeCardMakerTags(tags);
  syncCardMakerTagsInput();
  renderCardMakerTagUI();
}

function getSuggestedTagsForType(cardType) {
  if (!cardType) return [];
  return dedupeCardMakerTags(
    getAllCards()
      .filter((card) => card.type === cardType)
      .flatMap((card) => card.tags || [])
  );
}

function toggleCardMakerTag(tag) {
  const normalized = normalizeTag(tag);
  const exists = cardMakerSelectedTags.some((entry) => normalizeTag(entry) === normalized);
  setCardMakerSelectedTags(
    exists
      ? cardMakerSelectedTags.filter((entry) => normalizeTag(entry) !== normalized)
      : [...cardMakerSelectedTags, tag]
  );
}

function addCustomCardMakerTag() {
  const value = (cardCustomTagInput?.value || "").trim();
  if (!value) return;
  setCardMakerSelectedTags([...cardMakerSelectedTags, value]);
  if (cardCustomTagInput) cardCustomTagInput.value = "";
}

function createCardMakerTagChip(label, isActive, onClick) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip tag-chip";
  if (isActive) chip.classList.add("is-active");
  chip.textContent = label;
  chip.addEventListener("click", onClick);
  return chip;
}

function renderCardMakerTagUI() {
  if (!cardSelectedTagsEl || !cardSuggestedTagsEl || !cardTagHelper) return;

  const type = cardTypeInput?.value || "";
  const suggestions = getSuggestedTagsForType(type);

  cardSelectedTagsEl.innerHTML = "";
  cardSuggestedTagsEl.innerHTML = "";

  if (!type) {
    cardTagHelper.textContent = "Pick a card type to see suggested tags from existing cards.";
    return;
  }

  cardTagHelper.textContent = suggestions.length
    ? "Suggested tags come from existing cards of this type. Click to add or remove them."
    : "No existing tags yet for this card type.";

  if (cardMakerSelectedTags.length) {
    const selectedLabel = document.createElement("span");
    selectedLabel.className = "card-maker-tag-label";
    selectedLabel.textContent = "Selected tags";
    cardSelectedTagsEl.appendChild(selectedLabel);

    cardMakerSelectedTags.forEach((tag) => {
      cardSelectedTagsEl.appendChild(
        createCardMakerTagChip(tag, true, () => toggleCardMakerTag(tag))
      );
    });
  }

  if (suggestions.length) {
    const suggestedLabel = document.createElement("span");
    suggestedLabel.className = "card-maker-tag-label";
    suggestedLabel.textContent = "Suggested tags";
    cardSuggestedTagsEl.appendChild(suggestedLabel);

    suggestions.forEach((tag) => {
      const isActive = cardMakerSelectedTags.some((entry) => normalizeTag(entry) === normalizeTag(tag));
      cardSuggestedTagsEl.appendChild(
        createCardMakerTagChip(tag, isActive, () => toggleCardMakerTag(tag))
      );
    });
  }
}

function setCardMakerMode(isEditing, sharingLabel = "") {
  if (saveCardBtn) saveCardBtn.textContent = isEditing ? "Update Card" : "Save Card";
  if (cardMakerMode) {
    cardMakerMode.textContent = isEditing ? `Editing existing card${sharingLabel ? ` · ${sharingLabel}` : ""}` : "";
  }
}

function loadUserCardForEdit(cardId) {
  const card = state.userCards.find((c) => c.id === cardId);
  if (!card) return;
  editingCardId = card.id;
  if (cardTypeInput) cardTypeInput.value = card.type || "challenge";
  if (cardTitleInput) cardTitleInput.value = card.title || "";
  if (cardTextInput) cardTextInput.value = card.text || "";
  if (cardTagsInput) cardTagsInput.value = (card.tags || []).join(", ");
  setCardMakerSelectedTags(card.tags || []);
  if (cardAuthorInput) cardAuthorInput.value = card.author || "";
  if (cardSourceInput) cardSourceInput.value = card.source || "";

  const sharing = formatSharingStatus(card.sharingStatus);
  setCardMakerMode(true, sharing?.label || "");
  cardMakerStatus.textContent = "";
  cardMakerError.textContent = "";
  setActiveSection("maker");
  updatePreview();
}

function updatePreview() {
  const type = cardTypeInput?.value || "challenge";
  const title = cardTitleInput?.value || "";
  const text = cardTextInput?.value || "";
  const author = cardAuthorInput?.value || "";
  const source = cardSourceInput?.value || "";
  drawCardToCanvas({ canvas: previewCanvas, type, title, text, author, source });
}

function handleCardSave(event) {
  event.preventDefault();
  if (!cardMakerForm) return;
  cardMakerError.textContent = "";
  cardMakerStatus.textContent = "";

  const type = cardTypeInput.value;
  const title = cardTitleInput.value.trim();
  const text = cardTextInput.value.trim();

  if (!type || !title || !text) {
    cardMakerError.textContent = "Card type, title, and prompt text are required.";
    return;
  }

  const tags = dedupeCardMakerTags(parseTags(cardTagsInput.value));
  const author = cardAuthorInput.value.trim();
  const source = cardSourceInput.value.trim();
  const templatePath = getTemplateForType(type);

  // Ensure canvas is up to date, then export image
  drawCardToCanvas({ canvas: previewCanvas, type, title, text, author, source }).then(() => {
    const generatedImage = previewCanvas?.toDataURL("image/png") || "";
    const existing = editingCardId ? state.userCards.find((c) => c.id === editingCardId) : null;
    pendingCardDraft = {
      id: existing?.id || `user-${type}-${Date.now()}`,
      type,
      imagePath: generatedImage,
      generatedImage,
      templatePath,
      title,
      text,
      tags,
      author,
      source,
      isUserCreated: true,
      createdAt: existing?.createdAt || new Date().toISOString(),
      saveCount: existing?.saveCount || 0,
      sharingStatus: existing?.sharingStatus || null
    };
    openShareModal("card");
  });
}

function openShareModal(targetType = "card") {
  if (!shareModal) return;
  const hasDraft = targetType === "edition" ? Boolean(pendingEditionDraft) : Boolean(pendingCardDraft);
  if (!hasDraft) return;
  pendingShareTarget = targetType;

  if (shareModalTitle) {
    shareModalTitle.textContent = targetType === "edition" ? "Share edition" : "Choose how to share";
  }
  if (shareModalDescription) {
    shareModalDescription.textContent = targetType === "edition"
      ? "Select where this edition should live. You can change this later by editing it."
      : "Select where this card should live. You can change this later by editing it.";
  }
  shareModal.classList.remove("hidden");
}

function closeShareModal(clearDraft = false) {
  if (!shareModal) return;
  shareModal.classList.add("hidden");
  if (clearDraft) {
    pendingCardDraft = null;
    pendingEditionDraft = null;
    pendingShareTarget = "card";
  }
}

function finalizeCardSave(sharingStatus) {
  if (!pendingCardDraft) return;
  const newCard = {
    ...pendingCardDraft,
    sharingStatus,
    visibility: sharingStatus === "commons_pending" ? "commons" : "private"
  };
  const existingIdx = state.userCards.findIndex((c) => c.id === newCard.id);
  if (existingIdx >= 0) {
    state.userCards[existingIdx] = { ...state.userCards[existingIdx], ...newCard, updatedAt: new Date().toISOString() };
  } else {
    state.userCards = [...state.userCards, newCard];
  }
  saveUserCards(state.userCards);

  if (!isInPrivate(newCard.id)) {
    state.private = [...state.private, newCard.id];
    saveArray(STORAGE_KEYS.private, state.private);
  }

  renderAll();
  cardMakerForm?.reset();
  cardMakerSelectedTags = [];
  renderCardMakerTagUI();
  setCardMakerMode(false);
  editingCardId = null;
  updatePreview();
  closeShareModal();

  const statusMap = {
    private: existingIdx >= 0 ? "Card updated and saved privately." : "Card saved privately.",
    friends: existingIdx >= 0 ? "Card updated and shared with friends." : "Card shared with friends.",
    commons_pending: existingIdx >= 0 ? "Card updated and submitted to Game Commons for moderation." : "Card submitted to Game Commons for moderation."
  };
  cardMakerStatus.textContent = statusMap[sharingStatus] || (existingIdx >= 0 ? "Card updated." : "Card saved.");
  pendingCardDraft = null;
  pendingShareTarget = "card";
}

if (cardMakerForm) {
  cardMakerForm.addEventListener("submit", handleCardSave);
  cardMakerForm.addEventListener("reset", () => {
    cardMakerError.textContent = "";
    cardMakerStatus.textContent = "";
    editingCardId = null;
    cardMakerSelectedTags = [];
    setCardMakerMode(false);
    setTimeout(() => {
      renderCardMakerTagUI();
      updatePreview();
    }, 0);
  });

  [cardTitleInput, cardTextInput, cardAuthorInput, cardSourceInput].forEach((input) => {
    input?.addEventListener("input", updatePreview);
  });

  cardTypeInput?.addEventListener("input", () => {
    renderCardMakerTagUI();
    updatePreview();
  });

  cardTagsInput?.addEventListener("input", () => {
    cardMakerSelectedTags = dedupeCardMakerTags(parseTags(cardTagsInput.value));
    renderCardMakerTagUI();
  });

  cardAddTagBtn?.addEventListener("click", addCustomCardMakerTag);
  cardCustomTagInput?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    addCustomCardMakerTag();
  });

  updatePreview();
  renderCardMakerTagUI();
  setCardMakerMode(false);
}

shareModalClose?.addEventListener("click", () => closeShareModal(true));
shareModal?.querySelector(".modal-backdrop")?.addEventListener("click", () => closeShareModal(true));
shareOptions.forEach((btn) => {
  btn.addEventListener("click", (event) => {
    event.stopPropagation();
    const sharing = btn.dataset.sharing;
    if (!sharing) return;
    if (pendingShareTarget === "edition") {
      finalizeEditionShare(sharing);
      return;
    }
    finalizeCardSave(sharing);
  });
});

// Deck Builder wiring
const deckNameInput = document.getElementById("deck-name");
const deckSaveBtn = document.getElementById("deck-save");
const deckNewBtn = document.getElementById("deck-new");
const deckStatus = document.getElementById("deck-status");
const deckBoardSizeSelect = document.getElementById("deck-board-size");
const deckTypeButtons = document.querySelectorAll(".deck-type-button");

// Board Builder wiring
const boardNameInput = document.getElementById("board-name");
const boardSizeSelect = document.getElementById("board-size");
const boardSaveBtn = document.getElementById("board-save");
const boardNewBtn = document.getElementById("board-new");
const boardDeleteBtn = document.getElementById("board-delete");
const boardExportBtn = document.getElementById("board-export");
// Edition Builder wiring
const editionNameInput = document.getElementById("edition-name");
const editionDescriptionInput = document.getElementById("edition-description");
const editionBoardSelect = document.getElementById("edition-board");
const editionChallengeSelect = document.getElementById("edition-challenge-deck");
const editionInterventionSelect = document.getElementById("edition-intervention-deck");
const editionWildcardSelect = document.getElementById("edition-wildcard-deck");
const editionTeamAInput = document.getElementById("edition-team-a");
const editionTeamBInput = document.getElementById("edition-team-b");
const editionSaveBtn = document.getElementById("edition-save");
const editionShareBtn = document.getElementById("edition-share");
const editionNewBtn = document.getElementById("edition-new");
const editionExportBtn = document.getElementById("edition-export");
const editionExportBoardSvgBtn = document.getElementById("edition-export-board-svg");
const editionExportBoardPngBtn = document.getElementById("edition-export-board-png");
const editionExportBoardPdfA4Btn = document.getElementById("edition-export-board-pdf-a4");
const editionExportBoardPdfA3Btn = document.getElementById("edition-export-board-pdf-a3");
const editionExportBoardPdfA4TiledBtn = document.getElementById("edition-export-board-pdf-a4-tiled");
const editionExportDecksBtn = document.getElementById("edition-export-decks");
const editionExportStatus = document.getElementById("edition-export-status");
const teamPresetButtons = Array.from(document.querySelectorAll(".team-preset"));
const historicalForm = document.getElementById("historical-edition-form");
const simulatorModeButtons = Array.from(document.querySelectorAll(".simulator-mode"));
const simulatorHandButtons = Array.from(document.querySelectorAll(".simulator-hand"));
const simulatorDistributionButtons = Array.from(document.querySelectorAll(".simulator-distribution"));
const simulatorCustomChallenge = document.getElementById("simulator-custom-challenge");
const simulatorCustomIntervention = document.getElementById("simulator-custom-intervention");
const simulatorStartCards = document.getElementById("simulator-start-cards");
const simulatorSharedCards = document.getElementById("simulator-shared-cards");
const simulatorDrawRule = document.getElementById("simulator-draw-rule");
const simulatorTeamANames = document.getElementById("simulator-team-a-names");
const simulatorTeamBNames = document.getElementById("simulator-team-b-names");
const simulatorStartBtn = document.getElementById("simulator-start");
const simulatorBackBtn = document.getElementById("simulator-back");
const simulatorBoardArea = document.getElementById("simulator-board-area");
const simulatorHandChallenge = document.getElementById("simulator-hand-challenge");
const simulatorHandIntervention = document.getElementById("simulator-hand-intervention");
const simulatorPlayBtn = document.getElementById("simulator-play-card");
const simulatorNextPhaseBtn = document.getElementById("simulator-next-phase");
const simulatorAudienceScoreInput = document.getElementById("simulator-audience-score");
const simulatorAudienceNoteInput = document.getElementById("simulator-audience-note");
const simulatorRollBtn = document.getElementById("simulator-roll");
const simulatorLightningChallenge = document.getElementById("simulator-lightning-challenge");
const simulatorLightningIntervention = document.getElementById("simulator-lightning-intervention");
const simulatorLightningTie = document.getElementById("simulator-lightning-tie");
const simulatorWheelTrigger = document.getElementById("simulator-wheel-trigger");
const simulatorWheelChallenge = document.getElementById("simulator-wheel-challenge");
const simulatorWheelIntervention = document.getElementById("simulator-wheel-intervention");
const simulatorWheelCoopt = document.getElementById("simulator-wheel-coopt");
const simulatorWheelTrojan = document.getElementById("simulator-wheel-trojan");
const simulatorWheelWildcard = document.getElementById("simulator-wheel-wildcard");
const simulatorWheelScenario = document.getElementById("simulator-wheel-scenario");

const initialDeck = state.decks.find((d) => d.type === state.deckBuilderType) || state.decks[0] || createEmptyDeck();
setActiveDeck(initialDeck);
renderDeckLibrary();
renderDeckBrowser();

// Initialize board builder state
const initialBoard = state.boards[0] || createEmptyBoard();
setActiveBoard(initialBoard);
renderBoardBuilder();

// Initialize edition builder state
const initialEdition = state.editions[0] || createEmptyEdition();
setActiveEdition(initialEdition);

deckTypeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (deckStatus) deckStatus.textContent = "";
    setDeckBuilderType(btn.dataset.decktype);
  });
});

deckBoardSizeSelect?.addEventListener("change", (e) => {
  if (!state.activeDeck) return;
  state.activeDeck.boardSize = Number(e.target.value) || state.activeDeck.boardSize;
  state.activeDeck.updatedAt = new Date().toISOString();
  if (deckStatus) deckStatus.textContent = "";
  renderDeckEditor();
});

deckNameInput?.addEventListener("input", (e) => {
  if (!state.activeDeck) return;
  state.activeDeck.name = e.target.value;
  if (deckStatus) deckStatus.textContent = "";
});

deckSaveBtn?.addEventListener("click", () => {
  saveActiveDeck();
});

deckNewBtn?.addEventListener("click", () => {
  if (deckStatus) deckStatus.textContent = "";
  setActiveDeck(createEmptyDeck(state.deckBuilderType));
});

// Board builder listeners
boardNameInput?.addEventListener("input", (e) => {
  if (!state.activeBoard) return;
  state.activeBoard.name = e.target.value;
  const idx = state.boards.findIndex((b) => b.id === state.activeBoard.id);
  if (idx >= 0) {
    state.boards[idx] = { ...state.boards[idx], name: state.activeBoard.name };
    saveBoards();
    renderBoardLibrary();
  }
});

boardSizeSelect?.addEventListener("change", (e) => {
  if (!state.activeBoard) return;
  const newSize = Number(e.target.value) || state.activeBoard.size;
  state.activeBoard = syncBoardSize(state.activeBoard, newSize);
  const idx = state.boards.findIndex((b) => b.id === state.activeBoard.id);
  if (idx >= 0) {
    state.boards[idx] = syncBoardSize(state.boards[idx], newSize);
    saveBoards();
  }
  renderAll();
});

boardSaveBtn?.addEventListener("click", () => {
  saveActiveBoard();
});

boardNewBtn?.addEventListener("click", () => {
  setActiveBoard(createEmptyBoard());
  renderAll();
});

boardDeleteBtn?.addEventListener("click", () => {
  if (!state.activeBoard) return;
  if (!confirm("Delete this board?")) return;
  deleteBoard(state.activeBoard.id);
  renderAll();
});

boardExportBtn?.addEventListener("click", () => {
  if (boardExportModal) boardExportModal.classList.remove("hidden");
});

const boardExportOptions = Array.from(
  boardExportModal?.querySelectorAll("[data-board-export]") || []
);
boardExportOptions.forEach((btn) => {
  btn.addEventListener("click", async (event) => {
    event.stopPropagation();
    const action = btn.dataset.boardExport;
    if (!action) return;
    await handleBoardExport(action);
    boardExportModal?.classList.add("hidden");
  });
});

// Edition Builder listeners
editionNameInput?.addEventListener("input", (e) => {
  if (!state.activeEdition) state.activeEdition = createEmptyEdition();
  state.activeEdition.name = e.target.value;
  state.activeEdition.updatedAt = new Date().toISOString();
  renderEditionBuilder();
});

editionDescriptionInput?.addEventListener("input", (e) => {
  if (!state.activeEdition) state.activeEdition = createEmptyEdition();
  state.activeEdition.description = e.target.value;
  state.activeEdition.updatedAt = new Date().toISOString();
  renderEditionBuilder();
});

editionTeamAInput?.addEventListener("input", (e) => {
  if (!state.activeEdition) state.activeEdition = createEmptyEdition();
  state.activeEdition.teamAName = e.target.value;
  state.activeEdition.updatedAt = new Date().toISOString();
  renderEditionBuilder();
});

editionTeamBInput?.addEventListener("input", (e) => {
  if (!state.activeEdition) state.activeEdition = createEmptyEdition();
  state.activeEdition.teamBName = e.target.value;
  state.activeEdition.updatedAt = new Date().toISOString();
  renderEditionBuilder();
});

teamPresetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const teamA = btn.dataset.teamA || "";
    const teamB = btn.dataset.teamB || "";
    if (!state.activeEdition) state.activeEdition = createEmptyEdition();
    state.activeEdition.teamAName = teamA;
    state.activeEdition.teamBName = teamB;
    state.activeEdition.updatedAt = new Date().toISOString();
    if (editionTeamAInput) editionTeamAInput.value = teamA;
    if (editionTeamBInput) editionTeamBInput.value = teamB;
    renderEditionBuilder();
  });
});

editionSaveBtn?.addEventListener("click", () => {
  if (!state.activeEdition) state.activeEdition = createEmptyEdition();
  handleEditionSave();
});

editionShareBtn?.addEventListener("click", () => {
  if (!state.activeEdition) state.activeEdition = createEmptyEdition();
  handleEditionShare();
});

editionNewBtn?.addEventListener("click", () => {
  setActiveEdition(createEmptyEdition());
  const statusEl = document.getElementById("edition-status");
  if (statusEl) statusEl.textContent = "";
});

editionExportBtn?.addEventListener("click", () => {
  const modal = document.getElementById("edition-export-modal");
  if (modal) modal.classList.remove("hidden");
});

function setEditionExportStatus(message) {
  if (!editionExportStatus) return;
  editionExportStatus.textContent = message || "";
}

async function runEditionBoardExport(mode) {
  const edition = state.activeEdition || createEmptyEdition();
  const board = findBoardById(edition.boardId);
  if (!board) {
    setEditionExportStatus("Select a board to export.");
    return;
  }

  const baseName = `${getEditionExportBaseName(edition)}_board`;
  if (mode === "svg") await exportBoardSvg(board, baseName);
  if (mode === "png") await exportBoardPng(board, 3, baseName);
  if (mode === "pdf-a4") await exportBoardPdf(board, "a4", baseName);
  if (mode === "pdf-a3") await exportBoardPdf(board, "a3", baseName);
  if (mode === "pdf-a4-tiled") await exportBoardPdf(board, "a4-tiled", baseName);
}

async function runEditionDeckExport() {
  const edition = state.activeEdition || createEmptyEdition();
  const decks = [
    findDeckById(edition.challengeDeckId),
    findDeckById(edition.interventionDeckId),
    findDeckById(edition.wildcardDeckId)
  ];
  const missingLabels = ["Challenge", "Intervention", "Wildcard"].filter((_, idx) => !decks[idx]);
  const emptyLabels = ["Challenge", "Intervention", "Wildcard"].filter((_, idx) => decks[idx] && !decks[idx].cardIds?.length);

  if (missingLabels.length || emptyLabels.length) {
    const missingText = missingLabels.length ? `Missing decks: ${missingLabels.join(", ")}.` : "";
    const emptyText = emptyLabels.length ? `Empty decks: ${emptyLabels.join(", ")}.` : "";
    setEditionExportStatus(`${missingText} ${emptyText}`.trim());
    return;
  }

  try {
    setEditionExportStatus("Preparing combined deck PDF...");
    await exportEditionDecksToPdf(edition);
    setEditionExportStatus("Combined decks exported.");
  } catch (error) {
    console.error("Edition deck export failed", error);
    setEditionExportStatus("Export failed. Check console for details.");
  }
}

function setEditionExportButtonsEnabled() {
  const edition = state.activeEdition || createEmptyEdition();
  const boardOk = Boolean(findBoardById(edition.boardId));

  [
    editionExportBoardSvgBtn,
    editionExportBoardPngBtn,
    editionExportBoardPdfA4Btn,
    editionExportBoardPdfA3Btn,
    editionExportBoardPdfA4TiledBtn
  ].forEach((btn) => {
    if (btn) btn.disabled = !boardOk;
  });
  if (editionExportDecksBtn) editionExportDecksBtn.disabled = false;
}

[editionExportBoardSvgBtn, editionExportBoardPngBtn, editionExportBoardPdfA4Btn, editionExportBoardPdfA3Btn, editionExportBoardPdfA4TiledBtn]
  .forEach((btn) => {
    btn?.addEventListener("click", async () => {
      setEditionExportStatus("");
      btn.disabled = true;
      try {
        await runEditionBoardExport(btn.id.replace("edition-export-board-", ""));
      } finally {
        btn.disabled = false;
        setEditionExportButtonsEnabled();
      }
    });
  });

editionExportDecksBtn?.addEventListener("click", async () => {
  setEditionExportStatus("");
  editionExportDecksBtn.disabled = true;
  try {
    await runEditionDeckExport();
  } finally {
    editionExportDecksBtn.disabled = false;
    setEditionExportButtonsEnabled();
  }
});

simulatorModeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.mode || "2v2";
    state.simulator.teamMode = mode;
    renderSimulatorWizard();
  });
});

simulatorHandButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.hand || "closed";
    state.simulator.handVisibility = mode;
    renderSimulatorWizard();
  });
});

simulatorDistributionButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.distribution || "standard";
    state.simulator.distribution = mode;
    renderSimulatorWizard();
  });
});

simulatorCustomChallenge?.addEventListener("input", (event) => {
  const value = Number(event.target.value);
  state.simulator.customPlayers.challenge = Number.isFinite(value) ? value : 1;
  renderSimulatorWizard();
});

simulatorCustomIntervention?.addEventListener("input", (event) => {
  const value = Number(event.target.value);
  state.simulator.customPlayers.intervention = Number.isFinite(value) ? value : 1;
  renderSimulatorWizard();
});

simulatorStartCards?.addEventListener("input", (event) => {
  const value = Number(event.target.value);
  state.simulator.manualSetup.startCardsPerPlayer = Number.isFinite(value) ? value : 0;
  renderSimulatorWizard();
});

simulatorSharedCards?.addEventListener("input", (event) => {
  const value = Number(event.target.value);
  state.simulator.manualSetup.sharedCards = Number.isFinite(value) ? value : 0;
  renderSimulatorWizard();
});

simulatorDrawRule?.addEventListener("change", (event) => {
  state.simulator.manualSetup.drawRule = event.target.value || "none";
  renderSimulatorWizard();
});

simulatorTeamANames?.addEventListener("input", (event) => {
  state.simulator.playerNames.challenge = event.target.value || "";
});

simulatorTeamBNames?.addEventListener("input", (event) => {
  state.simulator.playerNames.intervention = event.target.value || "";
});

simulatorStartBtn?.addEventListener("click", () => {
  const playable = getPlayableEditions();
  const selected = playable.find((entry) => entry.id === state.simulator.selectedEditionId) || playable[0];
  if (!selected) return;
  const fieldCount = deriveFieldCountFromWedges(Number(findBoardById(selected.boardId)?.size) || 0);
  const validation = getSimulatorValidation(selected, fieldCount, state.simulator.teamMode, state.simulator.manualSetup, state.simulator.customPlayers);
  if (!validation.valid) return;
  const payload = buildSimulatorPayloadFromEdition(selected.id, {
    teamMode: state.simulator.teamMode,
    manualSetup: state.simulator.manualSetup,
    customPlayers: state.simulator.customPlayers,
    handVisibility: state.simulator.handVisibility,
    distribution: state.simulator.distribution,
    playerNames: state.simulator.playerNames
  });
  if (!payload) return;
  const session = createSimulatorSession(payload);
  persistSimulatorSession(session);
  renderSimulatorModule();
});

simulatorBackBtn?.addEventListener("click", () => {
  state.simulator.currentSessionId = "";
  saveSimulatorCurrentSessionId("");
  renderSimulatorModule();
});

simulatorBoardArea?.addEventListener("click", (event) => {
  const field = event.target.closest(".simulator-field");
  if (!field) return;
  handleSimulatorSelectField(field.dataset.fieldId);
});

simulatorHandChallenge?.addEventListener("click", (event) => {
  const chip = event.target.closest(".simulator-card-chip");
  if (!chip) return;
  handleSimulatorSelectCard(chip.dataset.cardId, chip.dataset.playerId, chip.dataset.team);
});

simulatorHandIntervention?.addEventListener("click", (event) => {
  const chip = event.target.closest(".simulator-card-chip");
  if (!chip) return;
  handleSimulatorSelectCard(chip.dataset.cardId, chip.dataset.playerId, chip.dataset.team);
});

simulatorPlayBtn?.addEventListener("click", () => {
  handleSimulatorPlaySelectedCard();
});

simulatorNextPhaseBtn?.addEventListener("click", () => {
  handleSimulatorAdvancePhase();
});

simulatorAudienceScoreInput?.addEventListener("input", (event) => {
  const value = Number(event.target.value);
  handleSimulatorAudienceScore(Number.isFinite(value) ? value : null);
});

simulatorAudienceNoteInput?.addEventListener("input", (event) => {
  handleSimulatorAudienceNote(event.target.value || "");
});

simulatorRollBtn?.addEventListener("click", () => {
  handleSimulatorRoll();
});

simulatorLightningChallenge?.addEventListener("click", () => {
  handleSimulatorLightningOutcome("challenge");
});

simulatorLightningIntervention?.addEventListener("click", () => {
  handleSimulatorLightningOutcome("intervention");
});

simulatorLightningTie?.addEventListener("click", () => {
  handleSimulatorLightningOutcome("tie");
});

simulatorWheelTrigger?.addEventListener("click", () => {
  handleSimulatorWheelOutcome("wildcard");
});

simulatorWheelChallenge?.addEventListener("click", () => {
  handleSimulatorWheelOutcome("challenge_shared");
});

simulatorWheelIntervention?.addEventListener("click", () => {
  handleSimulatorWheelOutcome("intervention_shared");
});

simulatorWheelCoopt?.addEventListener("click", () => {
  handleSimulatorWheelOutcome("coopt");
});

simulatorWheelTrojan?.addEventListener("click", () => {
  handleSimulatorWheelOutcome("trojan");
});

simulatorWheelWildcard?.addEventListener("click", () => {
  handleSimulatorWheelOutcome("wildcard");
});

simulatorWheelScenario?.addEventListener("click", () => {
  handleSimulatorWheelOutcome("scenario");
});

historicalForm?.addEventListener("submit", handleHistoricalEditionSave);

daoTabs.forEach((btn) => {
  btn.addEventListener("click", () => setDaoTab(btn.dataset.tab));
});

[daoThemeList, daoPlayerList, daoProposalList].forEach((list) => {
  list?.addEventListener("click", handleDaoVoteClick);
});

daoNominationForm?.addEventListener("submit", handleDaoNominationSubmit);

// Init
setDaoTab("next");
setActiveSection("dashboard");
renderAll();
hydrateStructuredSessions();
