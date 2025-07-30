import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
export default makeStyles((theme) => ({
    blockForm: {
        display: 'flex',
        flexDirection: 'column',
        width: 540,
        alignItems: 'center'
    },
    titleSelectPosition: {
        height: 35,
        fontWeight:400,
        fontSize:30,
        color:colors.titleBlack
    },
    listPosition: {
        marginTop: 20,
        width: 540,
    },
    position: {
        cursor:'pointer',
        backgroundColor: 'white',
        marginTop: 30,
        display: 'flex',
        padding: '23px 18px 30px 18px',
        width: '100%',
        boxShadow: '0px 0px 10px rgba(0, 0, 0, 0.1)',
        borderRadius: 4,
        alignItems: 'center',
    },
    avatar: {
        marginRight: 18,
        '& img': {
            width: 70,
            height: 70
        }
    },
    blockDetail: {
        width: 430,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    iconDetail: {
        cursor: 'pointer'
    },
    detailDepartment: {
        marginTop: 16,
        color: '#EFB714',
        fontSize: 20,
        fontWeight: 700,
        marginBottom: 8
    },  
    detailStaff: {
        color: '#333333',
        fontSize: 14,
        fontWeight: 400
    }

}));