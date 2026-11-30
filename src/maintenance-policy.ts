export const MAINTENANCE_SECTIONS = {exchange:'Новые обмены и калькулятор',account:'Личный кабинет и регистрация',verification:'Верификация',ved:'Платежи для бизнеса · ВЭД',referrals:'Реферальная программа',news:'Новости и статьи',support:'Форма обращения в поддержку'} as const;
export type MaintenanceSection=keyof typeof MAINTENANCE_SECTIONS;
export const MAINTENANCE_MESSAGE='Ещё чуть-чуть — и всё заработает. Мы уже заканчиваем работы. Спасибо, что подождёте 💙';
export type MaintenanceState={sections:Record<MaintenanceSection,boolean>;message:string;version:number;updatedAt:string|null};
export function routeMaintenance(route:string):MaintenanceSection[]{
 if(route==='/buy-usdt'||route==='/sell-usdt'||route==='/exchange/confirm')return ['exchange'];
 if(route.startsWith('/exchange/'))return []; // Existing exchange status remains accessible.
 if(route.startsWith('/account'))return ['account',...(route.startsWith('/account/referrals')?['referrals' as const]:route.startsWith('/account/verification')?['verification' as const]:[])];
 if(route==='/ved')return ['ved'];if(route==='/news'||route.startsWith('/news/'))return ['news'];return [];
}
export function apiMaintenance(path:string,method:string):MaintenanceSection[]{
 if(method==='POST'&&(path==='/api/exchanges'||path==='/api/quotes'))return ['exchange'];
 if(path.startsWith('/api/account/verification')&&method!=='GET')return ['verification'];
 if(path.startsWith('/api/account/referrals'))return ['account','referrals'];
 if(path.startsWith('/api/ved/'))return ['ved'];if(path==='/api/inquiries'&&method!=='GET')return ['support'];
 if(path.startsWith('/api/articles'))return ['news'];
 if(path.startsWith('/api/auth/')&&!['/api/auth/me','/api/auth/logout'].includes(path))return ['account'];
 if(path.startsWith('/api/account/')&&method!=='GET'&&!['/api/account/sessions/revoke','/api/account/logout-others'].includes(path))return ['account'];
 return [];
}
