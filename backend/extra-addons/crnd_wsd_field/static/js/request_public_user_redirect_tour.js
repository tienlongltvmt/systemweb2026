odoo.define('crnd_wsd_field.tour_request_public_user_redirect_with_fields', function (require) {
    'use strict';

    var tour = require('web_tour.tour');

    tour.register('crnd_wsd_fields_tour_request_public_user_redirect', {
        test: true,
        url: '/requests/new',
    }, [
        {
            content: "Check that we redirected to login page",
            trigger: "div:has(label:containsExact('Email'))",
        },
        {
            content: "Enter login",
            trigger: "input#login",
            run:     "text demo-sd-website",
        },
        {
            content: "Enter password",
            trigger: "input#password",
            run:     "text demo-sd-website",
        },
        {
            content: "Press submit",
            trigger: "button[type='submit']",
        },
        {
            content: "Select request category SaAS / Technical",
            trigger: "h4:has(span:containsExact('SaAS / Technical'))" +
                " input[name='category_id']",
        },
        {
            content: "Click 'Next' button",
            trigger: "button[type='submit']",
        },
        {
            content: "Select request type Create VM",
            trigger: "h4:has(span:containsExact('Create VM'))" +
                " input[name='type_id']",
        },
        {
            content: "Click 'Next' button",
            trigger: "button[type='submit']",
        },
        {
            content: "Fill CPU Data",
            trigger: "#request-data-fields > div:has(" +
                "label:containsExact('CPU')) > " +
                " input[name^='request_field_cpu']",
            run: "text 2 Cores",
        },
        {
            content: "Write request text",
            trigger: "#request_text",
            run: function () {
                $("#request_text").trumbowyg('html', "New request text");
            },
        },
        {
            content: "Click 'Create' button",
            trigger: "button[type='submit']",
        },
        {
            content: "Wait for congratulation page loaded",
            trigger: "#wrap:has(h2:contains('Congratulation'))",
        },
        {
            content: "Check request text",
            trigger: "div:containsExact('New request text')",
        },
    ]);
    return {};
});
