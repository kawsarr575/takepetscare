
import {getSettings} from '@/lib/store';
export default async function AdSense({placement}){let s;try{s=await getSettings();}catch{return null;}
 if(!s.adsense.enabled||!s.adsense.code||!s.adsense.placements?.[placement])return null;
 return <div className={`adSlot ad-${placement}`} dangerouslySetInnerHTML={{__html:s.adsense.code}}/>;}
