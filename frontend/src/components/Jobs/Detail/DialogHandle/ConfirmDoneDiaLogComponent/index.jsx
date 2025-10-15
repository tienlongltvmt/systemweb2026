import DialogClassCommon from '../DialogClassCommon';
import { fileToBase64, toastFail, toastSuccess } from '@commons/utils';
import * as workActions from '@actions/work';
import { actionDoneWorkApi } from '@services/apis/work';

class ConfirmDoneDialogClass extends DialogClassCommon {
    actionHandler(data, files, typeDialog, setLoadingAction) {
        const payload = {
            login: this.login,
        };
        var listFileData = [];
        var promises = [];
        if (files.length > 0) {
            files.forEach((fileInfo) => {
                var p = fileToBase64(fileInfo).then((b64data) => {
                    listFileData.push([fileInfo.name, b64data]);
                });
                promises.push(p);
            });
        }
        setLoadingAction(true);
        Promise.all(promises).then(() => {
            actionDoneWorkApi({
                ...payload,
                params: {
                    request_id: this.request_id,
                    done_reason: data?.reason,
                    action_type: typeDialog,
                    files: listFileData,
                },
            })
                .then((res) => {
                    if (res?.data?.result?.RESULT === 'SUCCESS') {
                        toastSuccess(res?.data?.result?.MESSAGE || 'Hoàn thành công việc thành công');
                        this.closeDialog(true);
                    } else {
                        toastFail(res?.data?.result?.MESSAGE);
                    }
                })
                .catch((err) => toastFail(err?.data?.result?.MESSAGE))
                .finally(() => setLoadingAction(false));
        });
    }
}

const ConfirmDoneDiaLogComponent = (props) => {
    const dialog = new ConfirmDoneDialogClass(
        'Ý kiến xác nhận hoàn thành',
        props.id,
        props.closeDialog,
        false,
        '',
       'Nhập ý kiến xác nhận hoàn thành'
    );
    return dialog.render(props);
};

export default ConfirmDoneDiaLogComponent;
