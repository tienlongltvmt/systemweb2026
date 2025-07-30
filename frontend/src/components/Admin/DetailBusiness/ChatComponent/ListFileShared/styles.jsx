import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        width: 460,
        justifyContent: 'center',
    },
    reAssignment: {
        width: 460
    },
    componentChild: {
        width: '100%',
        padding: '15px 24px',
        marginBottom: 8
    },
    imgAvatar: {
        width: 40,
        height: 40,
        resize:'center'
    },
    blockSearch: {
        marginTop: 20
    },
    listStaff: {
        marginTop: 20,
        marginBottom: 10
    },
    iconNodata:{
        alignSelf:'center',
        width:84,height:75,marginTop:20 
    },
    staffInfo: {
        display: 'flex',
        alignItems:'center',
        justifyContent:'space-between',
        width: '100%', 
        backgroundColor: colors?.smokeWhite,
        padding:'5px 15px 5px 20px',
        margin:'10px 0',
        borderRadius: 5
    },
    checkCircleIcon: {
        width:30,height:30
    },
    txtNameStaff: {
        fontSize:16,fontWeight:'500',
        color:colors?.black,
        width:'90%',
        textOverflow:'ellipsis',
        overflow: 'hidden',
        whiteSpace:'nowrap',
        cursor:'pointer'
    },
    boxInfo:{
        width:'100%',
        display:'flex',alignItems:'center'
    },
    txtDepartmentName: {
        fontSize: 14, fontWeight: '400',
        color: colors?.darkGray,
        width:'100%'
    },
    formInfoStaff: {
        width:'90%',display:'flex',
        flexDirection: 'column',
        paddingLeft: 14,
    },
    inputField: {
        borderRadius: 20,
        height: 46,
        width: '100%',
        display: 'flex',
        alignContent: 'center',
        paddingLeft: 15
    },
}));