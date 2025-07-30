// created by vandao on 01/04/2022
import { commonApi } from '@services/apis/common';
import DialogProjectClass from '../DialogProjectClass';
class ContinueCompletedProjectClass extends DialogProjectClass {
    run(){
    const payload = {
        data:{
            login:this.login,
            ids:this.id
        },
        key:"bas.project.management",
        method:"action_continue_doing",
    }
       return commonApi(payload)
    }
}

const ContinueProjectCompletedDialog = (props) => {
    const dialog = new ContinueCompletedProjectClass('Tiếp tục dự án',props.id,'Lý do tiếp tục');
    return dialog.render(props);
}

export default ContinueProjectCompletedDialog;