import { DoneDiaLog } from "../DoneWorkDialogComponent";

const ApproveWorkDialogComponent = (props) => {
    const title = props?.btnName === "Phê duyệt" ? 'y_kien_phe_duyet' : 'y_kien_thuc_hien'
    const dialog = new DoneDiaLog(title,props.id, props.closeDialog, props.privateWF, 'Nhập ý kiến', 'Nhập ý kiến');
    return dialog.render(props); 
}

export default ApproveWorkDialogComponent;