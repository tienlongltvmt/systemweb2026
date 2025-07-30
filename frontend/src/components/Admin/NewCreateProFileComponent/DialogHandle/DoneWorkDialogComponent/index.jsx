// created by vandao on 24/03/2022
import * as workActions from '@actions/work'; 
import DialogClassCommon from '../DialogClassCommon'; 
import * as _ from 'lodash'; 
import { fileToBase64 } from '@commons/utils';
export class DoneDiaLog extends DialogClassCommon {

    run(data, typeDialog) {
        const payload = {
            login: this.login,
            request_id: this.request_id,
        };
        this.dispatch(
            workActions.actionDoneWork({
                ...payload,
                done_reason: data?.reason,
                action_type: typeDialog
            })
        );
    }
}

const DoneWorkDialogComponent = (props) => {
    const dialog = new DoneDiaLog('y_kien_thuc_hien', props.id); 
    return dialog.render(props); 
}

export default DoneWorkDialogComponent; 