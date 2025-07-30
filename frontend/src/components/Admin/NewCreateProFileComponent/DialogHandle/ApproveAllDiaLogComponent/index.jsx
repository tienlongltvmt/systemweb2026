// created by vandao on 24/03/2022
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
            workActions.actionApprovedAll({
                ...payload,
                reason: data?.reason,
            })
       ); 
    }
}

const ApproveAllDiaLogComponent = (props) => {
    const dialog = new ApprovalAll('Ý kiến phê duyệt' ,props.id);
    return dialog.render(props); 
}

export default ApproveAllDiaLogComponent; 
