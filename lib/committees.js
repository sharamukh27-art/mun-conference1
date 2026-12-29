export const COMMITTEES = [
  {
    id: 'unsc', code: 'UNSC', name: 'Security Council', level: 'Advanced',
    agenda: 'Keeping international peace and security',
    about: 'Fifteen seats, five of them with a veto. Debate moves quickly, and one vote can stop a resolution.',
    paper: '#382A23', ink: '#FAF8F2',
  },
  {
    id: 'unga', code: 'UNGA', name: 'General Assembly', level: 'Intermediate',
    agenda: 'Progress on the Sustainable Development Goals',
    about: 'Every member state has one equal vote. Success comes from building the widest coalition in the room.',
    paper: '#777B5B', ink: '#FFFDF7',
  },
  {
    id: 'unhrc', code: 'UNHRC', name: 'Human Rights Council', level: 'Intermediate',
    agenda: 'Protecting human rights under pressure',
    about: 'Delegates weigh national sovereignty against the protection of people, often on specific cases.',
    paper: '#A65C41', ink: '#FFFDF7',
  },
  {
    id: 'who', code: 'WHO', name: 'World Health Organization', level: 'Beginner',
    agenda: 'Responding to a global health crisis',
    about: 'Practical and cooperative. A good first committee, where research and clear proposals carry the debate.',
    paper: '#E6DACA', ink: '#382A23',
  },
  {
    id: 'unep', code: 'UNEP', name: 'Environment Programme', level: 'Beginner',
    agenda: 'Climate action that every country can keep to',
    about: 'Balance growth with limits. Delegates negotiate targets, funding and who acts first.',
    paper: '#C9CBAE', ink: '#33351F',
  },
  {
    id: 'disec', code: 'DISEC', name: 'Disarmament and International Security', level: 'Advanced',
    agenda: 'Nuclear weapons and the path to disarmament',
    about: 'The First Committee of the General Assembly. Careful wording matters, because definitions decide everything.',
    paper: '#292725', ink: '#F5F0E8',
  },
]

export const COMMITTEE_IDS = COMMITTEES.map((c) => c.id)
export const committeeById = (id) => COMMITTEES.find((c) => c.id === id)
