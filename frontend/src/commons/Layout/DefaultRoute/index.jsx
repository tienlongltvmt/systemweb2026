import * as React from 'react';
import { Route } from 'react-router-dom';
import { PATH_ROUTE } from '@constants/pathRoute';
import clsx from 'clsx';
import DefaultComponents from '@components/Default';

function DefaultRoute(props) {
    const { component: ChildrenDefaultComponent, ...otherProps } = props;
    return (
        <Route
            {...otherProps}
            render={(routeProps) => (
                <>
                    <DefaultComponents {...otherProps}>
                        <ChildrenDefaultComponent {...routeProps} />
                    </DefaultComponents>
                </>
            )}
        />
    );
}

export default React.memo(DefaultRoute);
