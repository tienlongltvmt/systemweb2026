// created by vandao 24-03-2022
import * as workActions from '@actions/work';
import {RejectDialog} from '../RejectDialogComponent';
import {uploadFileApproveApi} from '@services/apis/uploadFile';

const RejectApproveDialogComponent = (props) => {
    const dialog = new RejectDialog('Ý kiến từ chối',props.id);
    return dialog.render(props);
}

export default RejectApproveDialogComponent;
