// created by vandao on 01/04/2022
import { commonApi } from '@services/apis/common';
import DialogProjectClass from '../DialogProjectClass';
class ClosedClass extends DialogProjectClass {
    run(){
    const payload = {
        data:{
            login:this.login,
            ids:this.id
        },
        key:"bas.project.management",
        method:"action_closed",
    }
       return commonApi(payload)
    }
}

const ClosedProjectDialog = (props) => {
    const dialog = new ClosedClass('Đóng dự án',props.id,'Lý do đóng');
    return dialog.render(props);
}

export default ClosedProjectDialog;