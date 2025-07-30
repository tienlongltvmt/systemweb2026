import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    titleHeader:{
        fontSize:24,fontWeight:'400',color:colors?.black
    },
    boxSearchButton:{
        "& .MuiButtonBase-root":{
          height:'32px !important',
          marginBottom:10,
        }
      },
    container: {},
    headerContainer: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      paddingTop: 21,
      borderWidth: 0,
      marginBottom: 16,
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
      flexDirection: 'column',
      backgroundColor: colors?.smokeWhite,
      marginLeft: 10,
      paddingLeft: 10,
      paddingRight: 22,
      paddingTop: 20,
      paddingBottom: 20,
    },
    headerSelect: {
      width: '100%',
      flexWrap: 'wrap',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
    },
    headerSelectBot: {
      width: '100%',
      marginTop: 20,
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    headerSelectBotIpad: {
      width: '100%',
      marginTop: 20,
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    headerSelectBottomIpad: {
      width: '70%',
      marginTop: 20,
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      marginLeft: '-2%',
    },
    iconFilter: {
      width: 16.7,
      height: 16.7,
    },
    headerSearchTitle: {
      fontSize: 24,
      fontWeight: '400',
      color: colors?.black,
      marginBottom: 25,
      marginTop: -10,
    },
    boxBudget: {
      '& .MuiTypography-root': {
        margin: 0,
      },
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
    boxHeader:{
        width:'100%',
        display:'flex',
        justifyContent:'space-between',
        alignItems:'center',
        paddingBottom:18
    },
    boxSelect:{
        height:40,minHeight:40,
        width:150,
        margin:0,
        paddingBottom:10,
        borderWidth:1,borderColor:colors?.skyGray,
        borderStyle:'solid',
        borderRadius:5
    },
    //////////////////////////
    formControl: {
        '& .MuiFormControl-marginNormal': {
            marginTop: 0,
            marginBottom: 0,
        },
        minHeight: 40,
    },
    boxTotal:{
        width:140,height:30,borderWidth:1,borderRightWidth:0,
        borderColor:colors?.lightGray,borderStyle:'solid',
        borderTopLeftRadius:5,borderBottomLeftRadius:5,
        display:'flex',justifyContent:'center',alignItems: 'center',
    },
    boxUrgency:{
        width:140,height:30,borderWidth:1,
        borderColor:colors?.lightGray,borderStyle:'solid',
        display:'flex',justifyContent:'center',alignItems: 'center',
    },
    boxNoUrgency:{
        width:137,height:30,borderWidth:1,borderLeftWidth:0,
        borderColor:colors?.lightGray,borderStyle:'solid',
        borderTopRightRadius:5,borderBottomRightRadius:5,
        display:'flex',justifyContent:'center',alignItems: 'center',
    },
    txtTotal:{
        fontSize:14,fontWeight:700, color:colors?.black
    },
    txtNameField:{
        fontSize:14,fontWeight:400, color:colors?.black
    },
    txtDepartmentName:{
        fontSize:16,fontWeight:'700',color:colors?.black
    },
    boxContainer:{
        width:'100%', display:'flex', justifyContent:'flex-end',paddingBottom:35
        ,borderWidth:0, borderTopWidth:1,borderColor:'#EBEBEB',
        borderStyle:'solid',
        paddingTop:16
    },
    boxSearch:{
         display:'flex', justifyContent:'space-between',paddingBottom:30
    },
    '@media (max-width: 836px)': {
        boxContainer: {
            display: 'block'
        }
    }
}));