import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    workSummary: {
        width: '100%',
        padding: '16px 0'
    },
    
    // title: {
    //     color: colors.titleBlack,
    //     fontSize: 16,
    //     fontWeight: 500,
    //     lineHeight: 2.5
    // },
    headerRight: {
        display: 'flex',
        flexDirection: 'rows',
        float: 'right'
    },
    text: {
        fontSize: 16,
    },
    listWork: {
        marginTop: 10,
        padding: '13px 13px 5px 43px',
        '& div': {
            marginBottom: 10
        }
    },
    detailWork: {
        marginTop: 5,
        display: 'flex',
        justifyContent: 'space-between'
    },
    normalText: {
        color: '#999999',
        display: 'flex',
        flexDirection: 'row',
        fontSize: 14,
        fontWeight: 400,
        '& div': {
            minWidth: 10,
            height: 10,
            backgroundColor: '#999999',
            marginTop: 3,
            marginRight: 5
        }
    },
    importantText: {
        display: 'flex',
        flexDirection: 'row',
        color: '#4A90E2',
        fontSize: 14,
        fontWeight: 400,
        '& div': {
            minWidth: 10,
            height: 10,
            backgroundColor: '#4A90E2',
            marginTop: 3,
            marginRight: 5
        }
    },
    emergencyText: {
        display: 'flex',
        flexDirection: 'row',
        color: '#ff0000',
        fontSize: 14,
        fontWeight: 400,
        '& div': {
            minWidth: 10,
            height: 10,
            backgroundColor: '#ff0000',
            marginTop: 3,
            marginRight: 5
        }
    },
    detailRating: {
        // marginTop: 15,
    },
    ratingStar: {
        marginTop: 10,
        lineHeight: 0,
        '& .MuiRating-root.Mui-disabled': {
            opacity:1
        }
    },
    boxRating: {
        backgroundColor: '#F5F5F5',
        marginBottom: 1,
        padding: '11px 10px 16px 18px',
        borderRadius: 5,
    },
    titleRateDetail: {
        fontSize: 14,
        fontWeight: 400,
        margin: 'auto',
        marginTop: 17,
        color: '#000000',
        cursor: 'pointer'
    },
    ShapeContainer:{
        display: 'flex',
        justifyContent:'space-around',
        width:'100%'
    },
    // new
    workBlock: {
        display:'flex',
        flexDirection:'column',
        width:'100%',
        padding: '0 16px'
    },
    overDueTitleInfo: {
        fontSize: 16,
        color: '#FF6650'
    },
    overDueBoxEmergency: {
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 4,
        border: '1px solid #FF6650',
        boxSizing: 'border-box',
        padding: '11px 2px 14px 2px',
        height: '100%',
        justifyContent: 'space-between',
        maxHeight: 65,
        width: 140
    },
    due: {
        marginTop: 20
    },
    dueTitleInfo: {
        fontSize: 16,
        color: '#4A90E2'
    },
    dueBoxEmergency: {
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 4,
        border: '1px solid #4A90E2',
        boxSizing: 'border-box',
        padding: '11px 2px 14px 2px',
        height: '100%',
        justifyContent: 'space-between',
        maxHeight: 65,
        width: 140
    },
    numberWork: {
        fontSize: 16,
        fontWeight: 700,
        textAlign: 'center',
        marginBottom: 2
    },
    textNumber: {
        fontSize: 24,
        fontWeight: 500,
        color: '#000000',
    },
}));