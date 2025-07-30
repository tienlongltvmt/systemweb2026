// created by vandao on 01/04/2022
import * as commonActions from '@actions/common'; 
import { fileToBase64 } from '@commons/utils';
import { commonApi } from '@services/apis/common';
import DialogProjectClass from '../DialogProjectClass';

class CancelProject extends DialogProjectClass {
    run(){
    const payload = {
        data:{
            login:this.login,
            ids:this.id
        },
        key:"bas.project.management",
        method:"action_cancel",
    }
       return commonApi(payload)
    }
}

const CancelProjectDialog = (props) => {
    const dialog = new CancelProject('Hủy Dự án',props.id,'Lý do hủy dự án');
    return dialog.render(props);
}

export default CancelProjectDialog;