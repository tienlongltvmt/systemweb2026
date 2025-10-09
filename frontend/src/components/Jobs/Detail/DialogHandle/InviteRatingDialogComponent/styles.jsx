import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

const text = {
    fontSize:14,
    lineHeight:'20px',
    fontWeight:400,
};

export default makeStyles((theme) => ({
    rootInvite:{
        display:'flex',
        flexDirection:'column',
        width:'100%',
        '& .MuiFormControlLabel-root':{
            margin:0
        }
    },
    boxMargin:{
        display:'flex',
        maxWidth:'498px',
        alignSelf:'center',
        width:'100%',
        '& .MuiInputBase-root':{
            maxWidth:498,
            height:'37px !important',
        }
    },
    listStaff: {
        margin: '16px 0 20px 0',
        display:'flex',
        flexDirection:'column',
        gap: 8,
    },
    staffInfo: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        borderRadius: 5,
        justifyContent: 'space-between',
        padding: 12,
        border: `1px solid ${colors.white}`,
    },
    checkCircleIcon: {
        width:24,height:24
    },
    txtNameStaff: {
        fontSize:16,
        fontWeight:'500',
        lineHeight: '150%',
        color: colors.systemBlack
    },
    disabledText:{
        fontSize:12,
        fontWeight:'500',
        lineHeight: '150%',
        color: colors.brandMainC600
    },
    txtDepartmentName: {
        fontSize: 14, fontWeight: '400',
        color: '#888888'
    },
    formInfoStaff: {
        paddingLeft: 14,
        display:'flex',
        flexDirection:'column',
        gap:8
    },
    inputField: {
        borderRadius: 20,
        height: 46,
        width: '100%',
        display: 'flex',
        alignContent: 'center',
        paddingLeft: 15
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        margin: 0,
    },
    imgAvatar: {
        width: 49, height: 49, borderRadius: '50%',
        resize:'center'
    },
    listStaffSearch:{
        display:'flex',
        alignItems:'center',
        justifyContent:'center',

        fontSize:20,
        lineHeight:'24px',
        marginTop: 48,
    },
    boxUserChoose:{
        display:'flex',
        gap:10,
        padding: '20px 0',
        borderBottom: '1px solid #ECECEC',
    },
    textLeft:{
        ...text,
        color:'#646464',
    },
    textRight:{
        ...text,
        color: '#000000',
    },
    activeBoxStyle: {
      border: `1px solid ${colors.brandSecondC1000}`,
      borderRadius: 16
    },
    cssContentDialog: {
      maxHeight: 480,
    }
}));