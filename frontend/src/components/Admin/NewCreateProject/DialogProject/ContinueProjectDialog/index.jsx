// created by vandao on 01/04/2022
import { commonApi } from '@services/apis/common';
import DialogProjectClass from '../DialogProjectClass';
class ContinueClass extends DialogProjectClass {
    run(){
    const payload = {
        data:{
            login:this.login,
            ids:this.id
        },
        key:"bas.project.management",
        method:"action_hold_to_doing",
    }
       return commonApi(payload)
    }
}

const ContinueProjectDialog = (props) => {
    const dialog = new ContinueClass('Tiếp tục dự án',props.id,'Lý do tiếp tục');
    return dialog.render(props);
}

export default ContinueProjectDialog;