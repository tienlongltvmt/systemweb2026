import * as workActions from '@actions/work'; 
import DialogClassCommon from '../DialogClassCommon'; 

export class ApprovalAll extends DialogClassCommon{
    actionHandler (data){
        const payload = {
            login: this.login,
            request_id: this.request_id,
        };
        const { actionApprovedAll } = workActions; 
        this.dispatch(
            actionApprovedAll({
                ...payload,
                reason: data?.reason,
            })
       ); 
    }
}

const ApproveAllDiaLogComponent = (props) => {
    const dialog = new ApprovalAll('y_kien_phe_duyet' ,props.id);
    return dialog.render(props); 
}

export default ApproveAllDiaLogComponent; 
