// created by vandao 24-03-2022
import * as workActions from '@actions/work';
import {DoneDiaLog} from '../DoneWorkDialogComponent';
import {uploadFileApproveApi} from '@services/apis/uploadFile';
export class RejectDialog extends DoneDiaLog {

    run(data, typeDialog) {
        const payload = {
            login: this.login,
            request_id: this.request_id,
        };
        this.dispatch(
            workActions.rejectWorkAction({
                ...payload,
                reason: data?.reason
            })
        );
    }
}

const RejectDialogComponent = (props) => {
    const dialog = new RejectDialog('Ý kiến trả lại',props.id);
    return dialog.render(props);
}

export default RejectDialogComponent;
