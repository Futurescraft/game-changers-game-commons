// Facilitator notes on how each side can convince the audience. Written for Capitalism (first side) vs Commonism (second side).
// They are prompts, not categories: a move can use several, and not every move needs one.
export const STRATEGIES = {
  first: [
    { title: "Play devil's advocate convincingly", text: "Be scarily persuasive, or show how capitalist reproduction really works: advocacy, x-washing (green-, social-, open-washing), subtle or not." },
    { title: "Present the cold-hearted facts", text: "Numbers, constraints, what scales and what does not." },
    { title: "Tell the convert's story", text: "You were once a commonist, but you switched sides because you are realistic." },
    { title: "Make fun of the other team", text: "And so of yourselves too. Humour that disarms." },
    { title: "Call the other team underpowered", text: "Unrealistic, a nice idea that will not survive contact with the world." }
  ],
  second: [
    { title: "Call out the bullshit", text: "Name what is wrong or evasive in the capitalist claims." },
    { title: "Own your story", text: "Do not just react to the other team. Tell the story on your own terms." },
    { title: "Give specifics, not buzzwords", text: "Who does what, who decides, how it is paid for." }
  ],
  both: [
    { title: "Be specific rather than abstract", text: "A startup, a local coop, something from your own experience." },
    { title: "Convince the audience, not the other team", text: "Engaging the other team is still part of the play." }
  ]
};

// For someone who is stuck and cannot find a first word. Plain sentences to fill in, nothing to memorise.
// `steps` work for any card; `first` and `second` are openers for each side. Fill the gaps with anything, even a guess.
export const STARTERS = {
  steps: [
    { title: "Say what the card says", say: "This card is about [the card, in your own words]." },
    { title: "Say who it touches", say: "Think of [a person: a nurse, a farmer, a student, a neighbour] in [the field]." },
    { title: "Say what happens next", say: "With this, [what changes for them]. Without it, [what stays the same]." },
    { title: "Finish with one line", say: "That is why [your team] says [one sentence the audience can repeat]." }
  ],
  first: [
    { title: "Make it an opening", say: "This is not only a problem, it is a chance. We can [build, fund or sell something] so that [people] can [get something they want]." },
    { title: "Say it already works", say: "This already happens: [an example you know]. We just do it at scale." },
    { title: "Ask the hard question", say: "Nice idea, but who pays for it, and who keeps it running?" }
  ],
  second: [
    { title: "Ask who it is for", say: "That sounds fine until you ask who it is for. It leaves out [a group of people]." },
    { title: "Point to people already doing it", say: "People already do this: [a place or group you know]. It works because [one reason]." },
    { title: "Hand it to the people", say: "What if this belonged to the people who use it? Then [what would change]." }
  ],
  both: [
    { title: "Tell a short story", say: "Someone I know [what happened to them]. That is what this looks like." },
    { title: "Answer the other team", say: "They said [one thing they said]. But [what they left out]." },
    { title: "Ask the audience", say: "Raise your hand if [something many of them will have lived]." }
  ],
  note: "It is fine to read the card out loud, to use a made-up example, to be funny, or to hand over to a teammate. A move is a story, not an exam."
};
