//create by vandao 24-03-2022
import { DoneDiaLog } from "../DoneWorkDialogComponent";

const ApproveWorkDialogComponent = (props) => {
    const dialog = new DoneDiaLog('Ý kiến phê duyệt',props.id); 
    return dialog.render(props); 
}

export default ApproveWorkDialogComponent;