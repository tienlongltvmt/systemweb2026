import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        
    },
    headerContainer: {
        display: 'flex',
        flexDirection:'column',
        width: '100%',
        borderWidth:0,
        paddingTop:21
    },
    headerFilter: {
        width: '3%',
        backgroundColor: colors?.lightGray,
        '& focus': {
            backgroundColor: colors.mediumGray,
        },
        '&:hover': {
            backgroundColor: colors.mediumGray,
        },
    },
    headerSearch: {
        width: '97%',
        display: 'flex',
        flexDirection:'column',
        backgroundColor: colors?.smokeWhite,
        marginLeft:10,
        paddingLeft: 10, paddingRight: 22,
        paddingTop:20,paddingBottom:20
    },
    headerSelect: {
        width: '100%',flexWrap: 'wrap',
        display: 'flex', flexDirection: 'row',
        alignItems:'center',
    },
    headerSearchTitle: {
        fontSize: 24, fontWeight: '400',
        color: colors?.black,
        marginBottom: 25,
        marginTop:-10
    },
    staffInfo: {
        display: 'flex',alignItems:'center',justifyContent:'space-between',
        width: '100%', height: 60, backgroundColor: colors?.smokeWhite,
        paddingLeft:15,paddingRight:20, marginBottom:10
    },
    contentDialog: {
        display:'flex',flexDirection:'column',
        justifyContent: 'center', alignItems: 'center',
        paddingBottom:50,
    },
    checkCircleIcon: {
        width:30,height:30
    },
    txtNameStaff: {
        fontSize:16,fontWeight:'500'
    },
    txtDepartmentName: {
        fontSize: 14, fontWeight: '400',
        color: colors?.darkGray
    },
    formInfoStaff: {
        paddingLeft: 14,
    },
    boxRatingStar: {
        width:'50%',height:121, backgroundColor:colors?.borderGray 
    },
    imgAvatar:{
        width:40,height:40,
        borderRadius:'50%'
    },
    BoxSearchInput: {
        '& .MuiGrid-root': {
          height: 40,
        },
        '& .MuiFormControl-root': {
          height: 40,
        },
        '& .MuiInputBase-root': {
          height: '32px !important',
        },
      },
    boxSearchButton:{
        "& .MuiButtonBase-root":{
          height:'32px !important',
          marginBottom:10,
        }
    },
}));