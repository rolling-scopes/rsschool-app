const heroesBadges = {
  Congratulations: {
    name: 'Congratulations',
    pictureId: 23,
    url: 'Congratulations.svg',
  },
  Expert_help: {
    name: 'Expert help',
    pictureId: 39,
    url: 'ExpertHelp.svg',
  },
  Great_speaker: {
    name: 'Great speaker',
    pictureId: 29,
    url: 'GreatSpeaker.svg',
  },
  Good_job: {
    name: 'Good job',
    pictureId: 17,
    url: 'GoodJob.svg',
  },
  Helping_hand: {
    name: 'Helping hand',
    pictureId: 14,
    url: 'HelpingHandSloth.svg',
  },
  Hero: {
    name: 'Hero',
    pictureId: 25,
    url: 'Hero.svg',
  },
  Thank_you: {
    name: 'Thank you',
    pictureId: 12,
    url: 'ThankYou.svg',
  },
  Outstanding_work: {
    name: 'Outstanding work',
    pictureId: 33,
    url: 'OutstandingWork.svg',
  },
  Top_performer: {
    name: 'Top performer',
    pictureId: 34,
    url: 'TopPerformer.svg',
  },
  Job_Offer: {
    name: 'Job Offer',
    pictureId: 35,
    url: 'JobOffer.svg',
  },
  RS_activist: {
    name: 'RS activist',
    pictureId: 36,
    url: 'RSActivist.svg',
  },
  Jury_Team: {
    name: 'Jury team',
    pictureId: 36,
    url: 'JuryTeam.svg',
  },
  Mentor: {
    name: 'Mentor',
    pictureId: 37,
    url: 'Mentor.svg',
  },
  Coordinator: {
    name: 'Coordinator',
    pictureId: 38,
    url: 'Coordinator.svg',
  },
  Contributor: {
    name: 'Contributor',
    pictureId: 40,
    url: 'Contributor.svg',
  },
  Thanks: {
    name: 'Thanks',
    pictureId: 41,
    url: 'Thanks.svg',
  },
} satisfies Record<string, { name: string; pictureId: number; url: string }>;

export default heroesBadges;

export function getHeroBadge(id: string) {
  return Object.hasOwn(heroesBadges, id) ? heroesBadges[id as keyof typeof heroesBadges] : undefined;
}
