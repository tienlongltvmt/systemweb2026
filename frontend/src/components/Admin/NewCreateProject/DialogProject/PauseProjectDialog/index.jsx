// created by vandao on 01/04/2022
import * as commonActions from '@actions/common'; 
import { fileToBase64 } from '@commons/utils';
import { commonApi } from '@services/apis/common';
import DialogProjectClass from '../DialogProjectClass';
class PauseProject extends DialogProjectClass {
    run(){
    const payload = {
        data:{
            login:this.login,
            ids:this.id
        },
        key:"bas.project.management",
        method:"action_hold",
    }
       return commonApi(payload)
    }
}

const PauseProjectDialog = (props) => {
    const dialog = new PauseProject('Tạm dừng dự án',props.id,'Lý do tạm dừng');
    return dialog.render(props);
}

export default PauseProjectDialog;