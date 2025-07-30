
import { mapLabelTabPosition ,mapKeyTab} from "./constants";

export const checkShowByField = (fields, key) => {
  const ob = fields.find(ob => ob.key === key);
  if (ob) {
    return !ob.invisible;
  }
  return false;
}

export const getTabFieldsByPosition = (fields, type) => {
  let R = [];
  const listKeyTab = fields.filter(e=>!e.invisible && e.key !== mapKeyTab["ndykcc"]).map(e=>e.key) || [];
  listKeyTab.forEach(element => {
    if(element==='cms_content_tab'){
      if(type==='task'){
        element= 'task_content_tab';
      }
      else if(type === 'service_desk'){
        element = 'service_desk_content_tab';
      }
    }
    const position = mapLabelTabPosition[element];
    R[position] = element;
  });
  return R.filter(e=>!!e);
}