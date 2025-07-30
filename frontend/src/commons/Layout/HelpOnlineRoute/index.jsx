import * as React from 'react';
import { Route } from 'react-router-dom';
import { PATH_ROUTE } from '@constants/pathRoute';
import clsx from 'clsx';
import HelpOnlineContainer from '@containers/Admin/HelpOnlineContainer';

function HelpOnlineRoute(props) {
    const { component: ChildrenDefaultComponent, ...otherProps } = props;
    return (
        <HelpOnlineContainer {...otherProps}>
            <ChildrenDefaultComponent />
        </HelpOnlineContainer>
    );
}

export default React.memo(HelpOnlineRoute);