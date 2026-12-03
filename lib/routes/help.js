import open from 'open';

/**
 @param {import('../router.js').default} app
 @returns {Promise<unknown>}
 */
export const help = async app => {
  const answer = await app.adapter.prompt([{
    name: 'whereTo',
    type: 'select',
    message: 'Here are a few helpful resources.\n\nI will open the link you select in your browser for you',
    choices: [{
      name: 'Take me to the documentation',
      value: 'https://yeoman.io/learning/',
    }, {
      name: 'View Frequently Asked Questions',
      value: 'https://yeoman.io/learning/faq.html',
    }, {
      name: 'File an issue on GitHub',
      value: 'https://yeoman.io/contributing/opening-issues.html',
    }, {
      name: 'Take me back home, Yo!',
      value: 'home',
    }],
  }]);

  if (answer.whereTo === 'home') {
    console.log('I get it, you like learning on your own. I respect that.');
    return app.navigate('home');
  }

  return open(answer.whereTo);
};
