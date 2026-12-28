import {CloudImage,cloudMatch} from './cloudImageCatalog';
import type {Exercise} from './model';
import {matchedImageId,normalizeImageName} from './imageMatching';
export function missingImages(exercises:Exercise[],catalog:CloudImage[]=[]){return exercises.filter(e=>!/^https:\/\/\S+$/i.test(e.imageUrl.trim())&&!matchedImageId(e)&&!cloudMatch(e,catalog));}
export function imageRequests(exercises:Exercise[],catalog:CloudImage[]=[]){return missingImages(exercises,catalog).map(({id,name,equipment,muscles})=>({id,name,equipment,muscles}));}
export function muscleGroup(e:Exercise){const m=normalizeImageName(e.muscles[0]||'');if(/chest|pectoral/.test(m))return 'Chest';if(/back|lat|trap/.test(m))return 'Back';if(/shoulder|delt/.test(m))return 'Shoulders';if(/bicep|tricep|forearm/.test(m))return 'Arms';if(/quad|hamstring|glute|calf|calves|leg/.test(m))return 'Legs';if(/abs|core|abdominal/.test(m))return 'Core';if(/cardio/.test(m))return 'Cardio';return 'Full body';}
