import chat from '../assets/chat.jpg';
import olivier from '../assets/olivier.jpg';
import ypc from '../assets/ypc.png';
import type { Promotion } from '../types/promotions';

export const promotionsByPage: Partial<Record<number, Promotion>> = {
  1: {
    title: 'YPC · PC reconditionnés',
    description: 'Je récupère et reconditionne des PC à Rennes pour leur donner une seconde vie.',
    image: ypc,
    imageAlt: 'Logo YPC',
    action: {
      kind: 'external',
      label: 'Voir mes PC sur Leboncoin',
      href: 'https://www.leboncoin.fr/boutique/7416777/ypc.htm',
    },
  },
  2: {
    title: 'Venez donner des croquettes à mon chat',
    description: 'Croquette, jambon, paté, peu importe il mangera tout ce que vous lui donnerez.',
    image: chat,
    imageAlt: 'Chat noir et blanc en pleine sieste sur le canapé',
    action: {
      kind: 'donation',
      label: 'Offrir des croquettes',
      confirmation: 'Merci pour les croquettes. Le chat ronronne déjà.',
    },
  },
  3: {
    title: 'Olivier Stephan',
    description: 'Recrutez-moi svp, je suis sympa et je travaille bien.',
    image: olivier,
    imageAlt: 'Olivier avec son chat',
  },
};
