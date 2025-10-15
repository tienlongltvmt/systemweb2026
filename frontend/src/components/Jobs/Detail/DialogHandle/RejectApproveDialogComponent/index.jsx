import { RejectDialog } from '../RejectDialogComponent';

const RejectApproveDialogComponent = (props) => {
    const dialog = new RejectDialog('Ý kiến từ chối',props.id, props.closeDialog,
      false,
      '',
     'Nhập ý kiến từ chối');
    return dialog.render(props);
}

export default RejectApproveDialogComponent;
