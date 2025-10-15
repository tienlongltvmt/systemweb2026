import { toastFail, toastSuccess } from '@commons/utils';
import { rejectWorkApi } from '@services/apis/work';
import DialogClassCommon from '../DialogClassCommon';
export class RejectDialog extends DialogClassCommon {
    run(data, typeDialog, result, listFilePublic, setLoadingAction, setReload) {
        const payload = {
            login: this.login,
            request_id: this.request_id,
        };
        rejectWorkApi({
            ...payload,
            reason: data?.reason
        }).then(res => {
            if (res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(res?.data?.result?.MESSAGE ? res?.data?.result?.MESSAGE  : 'Từ chối thành công');
                this.closeDialog(true)
                setReload(true);
            }
            else {
                toastFail(res?.data?.result?.MESSAGE ? res?.data?.result?.MESSAGE : 'Từ chối thất bại');
            }
        }).catch(err => toastFail(res?.data?.result?.MESSAGE ? res?.data?.result?.MESSAGE : 'Từ chối thất bại'))
    }
}

const RejectDialogComponent = (props) => {
    const dialog = new RejectDialog('Ý kiến trả lại',props.id, props.closeDialog,
      false,
      '',
     'Nhập ý kiến trả lại');
    return dialog.render(props);
}

export default RejectDialogComponent;
