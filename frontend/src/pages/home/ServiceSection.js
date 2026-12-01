import React from 'react';

import SectionTitle from '../../components/SectionTitle'

import SingleService from '../../components/Service/SingleService';

import { HOME_MOCK_DATA } from './homeMockData'

const Service = () => (
    <div className="react_popular_topics pt---100 pb---70">
      <div className="container">
        <SectionTitle Title="Vì sao chọn Vesta" />
        <div className="row">
          {HOME_MOCK_DATA.services.map((service) => (
            <div className="col-lg-3 col-md-6" key={service.title}>
              <SingleService itemImg={service.image} title={service.title} />
            </div>
          ))}
        </div>
      </div>
    </div>
);

export default Service;