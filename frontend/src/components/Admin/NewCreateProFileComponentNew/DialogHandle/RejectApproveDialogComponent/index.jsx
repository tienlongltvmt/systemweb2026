// created by vandao 24-03-2022
import { RejectDialog } from '../RejectDialogComponent';

const RejectApproveDialogComponent = (props) => {
    const dialog = new RejectDialog('Ý kiến từ chối',props.id);
    return dialog.render(props);
}

export default RejectApproveDialogComponent;
