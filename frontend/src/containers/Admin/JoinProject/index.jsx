import * as React from 'react';
import { getUserInfoAruze } from '@commons/storage';
import { connect,useSelector,useDispatch } from 'react-redux';
import {bindActionCreators, compose,} from 'redux';
import * as projectActions from '@services/actions/project';
import JoinProjectComponent from '@components/Admin/JoinProjectComponent';
import { withRouter, useHistory, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';

function JoinProject(props) {
    const {projectActionCreators} = props;
    const userInfoAruze = getUserInfoAruze();
    const defaultFilter = {
        limit: 10, 
        page: 1,
        total: 0
    };
    const [pagination, setPagination] = React.useState(defaultFilter);
    let dataListProjectInfo = useSelector(state=>state?.project?.listProjectInfo) || [];
    let totalProject =  useSelector(state=>state?.project?.totalProject) || 0;
    let statusProject =  useSelector(state=>state?.project?.status);
    
    const history =useHistory();
    const projectId = useParams();

    const getDataProjectInfo = () => {
        // projectActionCreators.getListProjectInfo({
        //     login: userInfoAruze?.login,
        //     project_id: Number(projectId?.id),
        //     limit: pagination.limit, 
        //     page: pagination.page,
        // });
    };
    const handleChangeFilter = (key, page) => {
        if (key === 'page' && String(page) !== String(pagination.page) ) {
            setPagination({...pagination, page: page});
        }
    };

    const handleClickTask = (taskId) => {
        history.push(`${PATH_ROUTE.listProjectTask}/${taskId}`);
    };

    React.useEffect(() => {
        getDataProjectInfo();
    }, [pagination.page, projectId]);
    
    const {isGetListProjectInfo} = statusProject;
    React.useEffect(() => {
        if (isGetListProjectInfo) {
            setPagination({...pagination, total: totalProject});
        }
    }, [statusProject]);
    return(
        <JoinProjectComponent
            handleChangeFilter={handleChangeFilter}
            pagination={pagination}
            dataListProjectInfo={dataListProjectInfo}
            handleClickTask={handleClickTask}
        />
    );
};
const mapStateToProps = (state) => ({

});
const mapDispatchToProps = (dispatch) => ({
    projectActionCreators: bindActionCreators(projectActions, dispatch),
});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(JoinProject);