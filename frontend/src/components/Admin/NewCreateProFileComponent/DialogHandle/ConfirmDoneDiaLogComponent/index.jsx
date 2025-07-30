
import DialogClassCommon from '../DialogClassCommon';
import { fileToBase64 } from '@commons/utils';
import * as workActions from '@actions/work';

class ConfirmDoneDialogClass extends DialogClassCommon {
    actionHandler(data, files, typeDialog) {
        const payload = {
            login: this.login,
            request_id: this.request_id,
        };
        const { actionDoneWork } = workActions;
        var reader = new FileReader();
        var listFileData = [];
        var promises = [];
        if (files.length > 0) {
            files.forEach(fileInfo => {
                var p = fileToBase64(fileInfo).then((b64data) => {
                    listFileData.push([fileInfo.name, b64data]);
                })
                promises.push(p);
            })
        }
        Promise.all(promises).then(() => {
            this.dispatch(
                workActions.actionDoneWork({
                    ...payload,
                    done_reason: data?.reason,
                    action_type: typeDialog,
                    files: listFileData
                })
            );
        });
    }
}

const ConfirmDoneDiaLogComponent = (props) => {
    const dialog = new ConfirmDoneDialogClass('Ý kiến xác nhận hoàn thành', props.id);
    return dialog.render(props);
}

export default ConfirmDoneDiaLogComponent;