// create by : vandao on 24.03.2022
import * as workActions from '@actions/work';
import { fileToBase64 } from '@commons/utils';
import DialogClassCommon from '../DialogClassCommon';

class RejectDone extends DialogClassCommon{
    actionHandler(data, files, typeDialog){
        console.log('files', files)
        const { actionRefuseDoneWork } = workActions
        var listFileData = [];
        var promises = [];
        const payload = {
            login: this.login,
            request_id: this.request_id,
        };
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
                actionRefuseDoneWork({
                    ...payload,
                    comment: data?.reason || '',
                    files: listFileData || []
                })
            );
        });
    }
}

const RejectDoneDialogComponent = (props) => {
    const dialog = new RejectDone('Ý kiến từ chối xác nhận', props.id)
    return dialog.render(props)
}

export default RejectDoneDialogComponent