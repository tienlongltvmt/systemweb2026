import { RejectDialog } from '../RejectDialogComponent';

const RejectApproveDialogComponent = (props) => {
    const dialog = new RejectDialog('Ý kiến từ chối',props.id, props.closeDialog);
    return dialog.render(props);
}

export default RejectApproveDialogComponent;
