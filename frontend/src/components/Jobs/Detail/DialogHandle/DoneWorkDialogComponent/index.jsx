import * as workActions from '@actions/work'; 
import DialogClassCommon from '../DialogClassCommon'; 
import * as _ from 'lodash'; 
import { fileToBase64, toastFail, toastSuccess } from '@commons/utils';
import { actionDoneWorkApi } from '@services/apis/work';
import { convertDateStringLocalToISOUTC } from '@constants/shared';

export class DoneDiaLog extends DialogClassCommon {
    run(data, typeDialog) {
        const payload = {
            login: this.login,
         
        };

        const baseParams = {
            request_id: this.request_id,
            done_reason: data?.reason,
            action_type: typeDialog,
        };

        if (typeDialog === 'action_done') {
            Object.assign(baseParams, {
                actual_performance: data?.actual_performance,
                employee_actual_complete_date: convertDateStringLocalToISOUTC(
                    data?.employee_actual_complete_date
                ),
            });
        }

        actionDoneWorkApi({
            ...payload,
            params: baseParams,
        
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
    const dialog = new DoneDiaLog('y_kien_thuc_hien', props.id, props.closeDialog, props.privateWF, props.titleTxtArea, props.placeHolderTxtArea);
    return dialog.render(props); 
}

export default DoneWorkDialogComponent; 