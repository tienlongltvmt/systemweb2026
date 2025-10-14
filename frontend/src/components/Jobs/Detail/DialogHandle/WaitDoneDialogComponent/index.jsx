import * as workActions from '@actions/work';
import { waitRateApi } from '@services/apis/work';
import DialogClassCommon from '../DialogClassCommon';
import { convertDateStringLocalToISOUTC } from '@constants/shared';
import { toastSuccess } from '@commons/utils';

class WaitDone extends DialogClassCommon {
    run(data, _, resultDataFile, __, setLoadingAction) {
        setLoadingAction(true);
        const payload = {
            login: this.login,
            params: {
                request_id: this.request_id,
                attachment_ids: resultDataFile?.data?.result?.attachment_ids || [],
                wait_done_reason: data?.reason,
                actual_performance: data?.actual_performance,
                employee_actual_complete_date: convertDateStringLocalToISOUTC(data?.employee_actual_complete_date),
            },
        };
        waitRateApi(payload)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess(res?.data?.result?.DATA ? res?.data?.result?.DATA  : 'Xác nhận hoàn thành xong!');
                    this.closeDialog(true);
                } else {
                    setLoadingAction(false);
                }
            })
            .catch((err) => console.error(err, 'err'));
    }
}

const WaitDoneDialogComponent = (props) => {
    const dialog = new WaitDone('y_kien_thuc_hien', props.id, props.closeDialog, props.privateWF, 'Nhập ý kiến', 'Nhập ý kiến');
    return dialog.render(props);
};

export default WaitDoneDialogComponent;
