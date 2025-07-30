import * as workActions from '@actions/work'; 
import DialogClassCommon from '../DialogClassCommon'; 
import * as _ from 'lodash'; 
import { fileToBase64, toastFail, toastSuccess } from '@commons/utils';
import { actionDoneWorkApi } from '@services/apis/work';
export class DoneDiaLog extends DialogClassCommon {
    run(data, typeDialog) {
        const payload = {
            login: this.login,
         
        };
        actionDoneWorkApi({
            ...payload,
            params:{
                request_id: this.request_id,
                done_reason: data?.reason,
                action_type: typeDialog
            }
        
        }).then(res => {
            if(res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(res?.data?.result?.MESSAGE || 'Hoàn thành công việc thành công');
                this.closeDialog(true)
            }
            else {
                toastFail(res?.data?.result?.MESSAGE);
            }
        }).catch(err => toastFail(err?.data?.result?.MESSAGE))
    }
}

const DoneWorkDialogComponent = (props) => {
    const dialog = new DoneDiaLog('y_kien_thuc_hien', props.id, props.closeDialog, props.privateWF); 
    return dialog.render(props); 
}

export default DoneWorkDialogComponent; 