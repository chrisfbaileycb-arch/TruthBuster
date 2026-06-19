-- Seed common SaaS vendors so detection can normalise merchant strings and
-- recognise typical billing cadence out of the box.
insert into public.vendor_registry
  (vendor_normalized, common_names, merchant_string_patterns, category, typical_billing)
values
  ('Adobe',      array['Adobe', 'Adobe Inc'],            array['ADOBE %', 'ADOBE *%'],            'creative',     'monthly'),
  ('Amazon Web Services', array['AWS', 'Amazon Web Services'], array['AMAZON WEB SERVICES%', 'AWS %'], 'cloud',  'monthly'),
  ('Atlassian', array['Atlassian', 'Jira', 'Confluence'], array['ATLASSIAN%'],                    'devtools',     'monthly'),
  ('Dropbox',   array['Dropbox'],                        array['DROPBOX%'],                       'storage',      'monthly'),
  ('Figma',     array['Figma'],                          array['FIGMA %', 'FIGMA*%'],             'design',       'monthly'),
  ('GitHub',    array['GitHub', 'GitHub Inc'],           array['GITHUB%', 'MSFT * GITHUB%'],      'devtools',     'monthly'),
  ('Google Workspace', array['Google', 'Google Workspace', 'GSuite'], array['GOOGLE *%', 'GSUITE%'], 'productivity', 'monthly'),
  ('HubSpot',   array['HubSpot'],                        array['HUBSPOT%'],                       'marketing',    'monthly'),
  ('Microsoft 365', array['Microsoft', 'Office 365', 'M365'], array['MICROSOFT%', 'MSFT %'],      'productivity', 'monthly'),
  ('Notion',    array['Notion', 'Notion Labs'],          array['NOTION%'],                        'productivity', 'monthly'),
  ('Slack',     array['Slack', 'Slack Technologies'],    array['SLACK%'],                         'communication','monthly'),
  ('Stripe',    array['Stripe'],                         array['STRIPE%'],                        'payments',     'monthly'),
  ('Zoom',      array['Zoom', 'Zoom Video'],             array['ZOOM.US%', 'ZOOM %'],             'communication','monthly')
on conflict (vendor_normalized) do nothing;
