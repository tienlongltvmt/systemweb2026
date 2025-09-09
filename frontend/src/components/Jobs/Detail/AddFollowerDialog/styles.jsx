import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

const text = {
    fontSize:14,
    lineHeight:'20px',
    fontWeight:400,
    fontFamily:'Roboto'
};

export default makeStyles((theme) => ({
    rootInvite:{
        display:'flex',
        flexDirection:'column',
        width:'100%',
        '& .MuiFormControlLabel-root':{
            margin:0
        },
        padding: '0 36px'
    },
    boxMargin:{
        display:'flex',
        alignSelf:'center',
        width:'100%',
        '& .MuiInputBase-root':{
            height:'37px !important',
            borderRadius: '10px'
        },
        '& .MuiOutlinedInput-notchedOutline':{
            border: '1px solid #D8D8D8',
        }
    },
    listStaff: {
        display:'flex',
        flexDirection:'column',
        gap:12,
        marginBottom:12,
        maxHeight:300,
        overflowY:'auto',
        overflowX:'hidden',
        marginTop: 24
    },
    staffInfo: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
    },
    activeBoxStyle: {
      background: '#F2F6FA',
      borderRadius: 16
    },
    checkCircleIcon: {
        width:49,height:49
    },
    txtNameStaff: {
        fontSize:16,
        fontWeight:'500',
        lineHeight: '150%',
        color: colors.systemBlack
    },
    disabledText:{
        fontSize:14,
        fontWeight:'500',
        lineHeight: '16px',
        color: '#8D9298'
    },
    txtDepartmentName: {
        fontSize: 14, fontWeight: '400',
        lineHeight: '150%',
        color: colors.brandMainC600
    },
    formInfoStaff: {
        paddingLeft: 14,
        display:'flex',
        flexDirection:'column',
        gap:4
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
        paddingTop:15,
        paddingBottom:20,
    },
    textLeft:{
        ...text,
        color:'#222222',
    },
    textRight:{
        ...text,
        fontWeight:500,
        color: '#222222',
    },
    loadMore:{
        display:'flex',
        alignItems:'flex-end',
        justifyContent:'center',
        width:'100%',

    }
}));