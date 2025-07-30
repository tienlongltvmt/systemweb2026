// create_by : vandao  on 24-03-2022 
import * as workActions from '@actions/work';
import DialogClassCommon from '../DialogClassCommon';
class RefuseDialog  extends DialogClassCommon{
    run(data) {
        const { rejectWorkAction } = workActions; 
        const payload = {
            login: this.login,
            request_id: this.request_id
        };
        this.dispatch(workActions.rejectWorkAction({ ...payload, reason: data?.reason }));
    }
}

const RefuseWorkDialogComponent = (props) => {
    const dialog = new RefuseDialog('Ý kiến từ chối',props.id);
    return dialog.render(props); 
}

export default RefuseWorkDialogComponent;
