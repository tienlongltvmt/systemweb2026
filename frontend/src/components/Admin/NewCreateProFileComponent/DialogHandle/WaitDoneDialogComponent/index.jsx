// created by vandao on 24/03/2022
import * as workActions from '@actions/work'; 
import DialogClassCommon from '../DialogClassCommon'; 
class WaitDone extends DialogClassCommon{
    run(data) {
        const payload = {
            login: this.login,
            request_id: this.request_id,
        };
        this.dispatch(
            workActions.waitRate({
                ...payload,
                wait_done_reason: data?.reason,
            })
        );
    }
}

const WaitDoneDialogComponent = (props) => {
    const dialog = new WaitDone('y_kien_thuc_hien',props.id);
    return dialog.render(props); 
}

export default WaitDoneDialogComponent; 
