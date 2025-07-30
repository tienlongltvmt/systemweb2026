import  { makeStyles } from '@material-ui/core/styles';
export default makeStyles((theme)=>({
    boxColorChartError:{
        width: 14,
        height: 14,
        backgroundColor: '#FF6650'
    },
    boxColorChartSuccess:{
        width: 14,
        height: 14,
        backgroundColor: '#F5F5F5',
        border: '1px solid #CCCCCC'
    },
    boxColorChartEmergency:{
        width: 14,
        height: 14,
        backgroundColor: '#4A90E2',
        border: '1px solid #CCCCCC'
    },
    boxColorChartImportant:{
        width: 14,
        height: 14,
        backgroundColor: '#007FFF',
        border: '1px solid #CCCCCC'
    },
    boxColerText:{
        display: 'flex',
        marginTop: 10,
        height: 14,
    },
    TextChart:{
        marginLeft: 10,
        alignSelf: 'center'
    },
    containerChart:{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent:'center',
        alignItems: 'center'
    }
}));