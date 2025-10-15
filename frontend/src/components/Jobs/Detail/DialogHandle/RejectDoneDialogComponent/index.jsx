import * as workActions from '@actions/work';
import { fileToBase64, toastFail, toastSuccess } from '@commons/utils';
import { actionRefuseDoneWorkApi } from '@services/apis/work';
import DialogClassCommon from '../DialogClassCommon';

class RejectDone extends DialogClassCommon {
    actionHandler(data, files, typeDialog, setLoadingAction) {
        var listFileData = [];
        var promises = [];
        const payload = {
            login: this.login,
        };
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
            actionRefuseDoneWorkApi({
                ...payload,
                params: {
                    request_id: this.request_id,
                    comment: data?.reason || '',
                    files: listFileData || [],
                },
            })
                .then((res) => {
                    if (res?.data?.result?.RESULT === 'SUCCESS') {
                        this.closeDialog(true);
                        toastSuccess(res?.data?.result?.MESSAGE || 'Từ chối xác nhận hoàn thành thành công.');
                    } else {
                        toastFail(
                            res?.data?.result?.MESSAGE ?? 'Từ chối xác nhận không thành công!'
                        );
                    }
                })
                .catch((err) =>
                    toastFail(err?.data?.result?.MESSAGE ?? 'Từ chối xác nhận không thành công!')
                )
                .finally(() => setLoadingAction(false));
        });
    }
}

const RejectDoneDialogComponent = (props) => {
    const dialog = new RejectDone(
      'Ý kiến từ chối xác nhận',
       props.id,
       props.closeDialog,
       false,
       '',
      'Nhập ý kiến từ chối xác nhận'
    );
    return dialog.render(props);
};

export default RejectDoneDialogComponent;
