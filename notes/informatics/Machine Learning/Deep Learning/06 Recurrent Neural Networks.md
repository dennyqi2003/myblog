[^Date]: 2026.12.18
[^Title]: Recurrent Neural Networks
[^Tag]: Informatics, Machine Learning, Deep Learning
[^Order]: 6

## Recurrent Neural Networks

### RNN Architecture

循环神经网络(recurrent neural network, RNN)是一种用来处理序列数据的架构。

以next symbol prediction为例，假设字母表里只有h、e、l、o四个字母，我们希望模型能通过预测next symbol来拼单词。比如，在读完“h”以后预测下一个字母是e，读完“he”以后预测下一个字母是l，读完“hel”以后预测下一个字母是l，读完“hell”以后预测下一个字母是o。在这个例子里，预测实际上是一个“四分类问题”。而注意到，在读完“hel”和“hell”时，模型最后读到的字母都是l，但我们希望模型给出不同的预测结果。可见，为了预测下一个字母，模型需要知道前面读到了哪些字母。一个很自然的想法是，每读完一个字母，就学习一组<u>关于目前为止读到的整个字符串的表征</u>。而读到一个新的字母时，就要在原有的表征的基础上，结合新读到的字母，重新计算这组表征。这样一来，无论已经读到了多少个字母，我们始终只需要维护固定数量的表征。

设词表为$\mathcal V$，其中$|\mathcal V|=K$，输入是一列符号$s_1,s_2,\cdots,s_T$，其中$s_t\in\mathcal V$。首先要为$\mathcal{V}$中每个符号选一个特定的$\mathbb{R}^{p}$中的向量表示，这样序列就可以表示为向量的序列$x_1,\cdots,x_T$。假设用$n$个实数来维护历史表征，那么令$h_t\in\mathbb{R}^n$，称为“隐状态(hidden state)”。其中$h_0=0$。引入待学习参数$W_h\in\mathbb{R}^{n\times n}$、$W_x\in\mathbb{R}^{n\times p}$和$b\in\mathbb{R}^n$，在读到第$t$个输入$x_t$时，做更新：

$$
h_t=g(W_hh_{t-1}+W_xx_t+b)
$$

其中$g$为激活函数，它为模型引入非线性，通常取$\tanh(x)=\dfrac{e^{x}-e^{-x}}{e^x+e^{-x}}$。$W_x$可以看作embedding。$W_h$是RNN中的一个关键设计，它可以看作对历史信息的一种控制与筛选机制。例如，当$W_h$取单位矩阵$I$时，历史信息$W_x x_1,W_x x_2,\cdots$只会做简单累加；当$W_h=0$时，模型会直接遗忘所有历史信息；当$W_h=0.9I$时，模型会以等比数列的方式对历史信息做权重衰减；等等。

为了做预测，再引入一个待学习参数$W_y\in\mathbb{R}^{K\times n}$用来做预测。在预测$s_t$的next symbol时，令

$$
F_t=W_yh_t
$$

这是一个$K$维向量，把它看作一个打分表，做softmax预测概率：
$$
P(s_{t+1}\mid s_{1},\cdots,s_t)=\text{softmax}_{s_{t+1}}(F_t) =\frac{e^{F_{t}^{(s_{t+1})}}}{\sum\limits_{v\in\mathcal V} e^{F_{t}^{(v)}}}
$$

用一个训练好的RNN生成序列时，每次把新生成字符接到已经生成的字符序列上，这称为“自回归(autoregressive)”的预测方式。

可以看到，RNN的待学习参数规模与序列长度$T$无关。换言之，一套固定的权重理论上可以处理任意长度的序列。模型反复把同一套权重应用在新的$x_t$和新的隐状态$h_{t-1}$上，所以这个架构称为“循环(recurrent)”架构。

### Back-Propagation Through Time

继续以next symbol prediction为例。RNN的训练样本集对应一个（或多个）符号串$s_1,s_2,\cdots,s_T$。记$\theta=(W_h,W_x,b,W_y)$，那么似然函数为

$$
L(\theta)=\prod\limits_{t=1}^{T}P(s_t\mid s_1,\cdots,s_{t-1})
$$

> 对于$t=1$时，模型需要给出上下文为空时的预测。为了处理类似这样的边界条件，RNN一般会引入特殊字符`BOS`(beginning of sequence)和`EOS`(end of sequence)，给训练集里的每个序列的开头加上BOS，结尾加上EOS。

由最大似然估计，我们要找$L(\theta)$的最大值点。目标函数设为似然函数的负对数$J(\theta)=-\log L(\theta)$。

代入$P(s_{t+1}\mid s_1,\cdots,s_t)=\dfrac{e^{F_t^{(s_{t+1})}}}{\sum\limits_{v\in\mathcal V}e^{F_t^{(v)}}}$，计算可得
$$
\begin{aligned}
J(\theta)&=-\log L(\theta)\\
&=-\sum_{t=1}^{T-1}\log\frac{e^{F_t^{(s_{t+1})}}}{\sum\limits_{v\in\mathcal V}e^{F_t^{(v)}}}\\
&=\sum_{t=1}^{T-1}\left(\log\sum_{v\in\mathcal V}e^{F_t^{(v)}}-F_t^{(s_{t+1})}\right)
\end{aligned}
$$
令$\ell_t=\log\sum\limits_{v\in\mathcal V}e^{F_t^{(v)}}-F_t^{(s_{t+1})}$，则$J(\theta)=\sum\limits_{t=1}^{T-1}\ell_t$。根据梯度下降的迭代公式$\theta\leftarrow\theta-\eta\dfrac{\partial J}{\partial\theta}$，我们要计算梯度$\dfrac{\partial J}{\partial\theta}$。为此只需计算$\dfrac{\partial\ell_t}{\partial\theta}$。根据$\theta=(W_h,W_x,b,W_y)$，分四部分来计算。

首先计算$\dfrac{\partial\ell_t}{\partial W_y}$。记$W_y$的第$v$行为$(W_y^{(v)})^\top$。根据$F_t=W_yh_t$，有$F_t^{(v)}=(W_y^{(v)})^\top h_t$。由链式法则
$$
\begin{aligned}
\frac{\partial\ell_t}{\partial W_y^{(v)}}
&=\frac{\partial\ell_t}{\partial F_t^{(v)}}\frac{\partial F_t^{(v)}}{\partial W_y^{(v)}}\\
&=\frac{\partial\left(\log\sum\limits_{u\in\mathcal V}e^{F_t^{(u)}}-F_t^{(s_{t+1})}\right)}{\partial F_t^{(v)}}\cdot\frac{\partial\left((W_y^{(v)})^\top h_t\right)}{\partial W_y^{(v)}}\\
&=\left(\frac{e^{F_t^{(v)}}}{\sum\limits_{u\in\mathcal V}e^{F_t^{(u)}}}-\mathbb 1[v=s_{t+1}]\right)h_t\\
&=\left(\text{softmax}_v(F_t)-\mathbb 1[v=s_{t+1}]\right)h_t
\end{aligned}
$$
令$r_t\in\mathbb R^K$，满足$r_t^{(v)}=\text{softmax}_v(F_t)-\mathbb 1[v=s_{t+1}]$，得到
$$
\frac{\partial\ell_t}{\partial W_y}=r_th_t^\top
$$
下面计算$\dfrac{\partial\ell_t}{\partial W_h}$。$\ell_t$是关于$F_t$的函数，$F_t$是关于$W_h$和$h_t$的函数。其中$h_t=g(z_t)$，$z_t=W_hh_{t-1}+W_xx_t+b$。这是一个递推式，$h_{t-1}$可以继续展开为$g(z_{t-1})$，依次类推。因此，$\ell_t$对$W_h$需要本质上需要先把表达式展开到$h_1$。为了方便书写，暂时把每一层的$W_h$看作$t$个不同的矩阵$W_h^{[1]},\cdots,W_h^{[t]}$，其中$z_k=W_h^{[k]}h_{k-1}+W_xx_k+b$。根据链式法则

$$
\dfrac{\partial\ell_t}{\partial W_h}
=\sum\limits_{k=1}^t\dfrac{\partial\ell_t}{\partial W_h^{[k]}}
$$

$\ell_t$对$W_h^{[k]}$求导时，只需把$\ell_t$展开到第$k$层，也即$\ell_t=(\cdots g(\cdots g(z_k)))$，$z_k=W_h^{[k]}h_{k-1}+W_xx_k+b$。那么，$\dfrac{\partial\ell_t}{\partial W_h^{[k]}}
=\dfrac{\partial\ell_t}{\partial z_k}\dfrac{\partial z_k}{\partial W_h^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}h_{k-1}^\top$。令$\delta_{t,k}=\dfrac{\partial\ell_t}{\partial z_k}\in\mathbb R^n$，则$\dfrac{\partial\ell_t}{\partial W_h}=\sum\limits_{k=1}^t\delta_{t,k}h_{k-1}^\top$。

下面计算$\delta_{t,k}$：

对于第$t$层，也即$k=t$时，有$\delta_{t,t}
=\dfrac{\partial\ell_t}{\partial z_t}=\dfrac{\partial\ell_t}{\partial F_t}\dfrac{\partial F_t}{\partial h_t}\dfrac{\partial h_t}{\partial z_t}=g'(z_t)\cdot(W_y^\top r_t)$。

对于第$t-1$层，也即$k=t-1$时，$\delta_{t,t-1}
=\dfrac{\partial\ell_t}{\partial z_{t-1}}
=\dfrac{\partial\ell_t}{\partial z_t}\dfrac{\partial z_t}{\partial h_t}\dfrac{\partial h_t}{\partial z_{t-1}}
=g'(z_{t-1})\cdot\left((W_h^{[t]})^\top\delta_{t,t}\right)
=g'(z_{t-1})\cdot(W_h^\top\delta_{t,t})$。

对于第$t-2$层，也即$k=t-2$时，$\delta_{t,t-2}=\dfrac{\partial\ell_t}{\partial z_{t-2}}=\dfrac{\partial\ell_t}{\partial z_{t-1}}\dfrac{\partial z_{t-1}}{\partial h_{t-2}}\dfrac{\partial h_{t-2}}{\partial z_{t-2}}=g'(z_{t-2})\cdot\left((W_h^{[t-1]})^\top\delta_{t,t-1}\right)=g'(z_{t-2})\cdot(W_h^\top\delta_{t,t-1})$。

以此类推会发现，求导的结果也是一个递推式，第$k$层$\delta_{t,k}$总是可以复用$\delta_{t,k+1}$层求导的结果：
$$
\delta_{t,k}=g'(z_k)\cdot(W_h^\top\delta_{t,k+1})
$$
这和MLP的反向传播的计算原理是一样的：MLP是在不同的层之间传播（横向），RNN是在同一个层关于时间$t$的迭代之间传播（纵向）。所以把RNN里这种计算梯度方式称为“关于时间的反向传播(back-propagation through time, BPTT)”。换言之，如果把RNN沿着时间展开，它就等效于一个$T$层的前馈神经网络（其实我们在计算梯度时就用到了这种等效）。从这个视角看，RNN相当于一种“参数共享”的多层神经网络，且网络深度$T$可以在test-time时灵活变化。这是“recurrent”架构（或“loop”架构）的特点，“recurrent GNN”、“looped transformer”都有这样的特点，训练时都需要做关于时间的反向传播。

下面计算$\dfrac{\partial\ell_t}{\partial W_x}$。和$W_h$一样，$W_x$也需要展开到最后一层。不过这里可以复用上面算出来的$\delta$：$\dfrac{\partial\ell_t}{\partial W_x^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}\dfrac{\partial z_k}{\partial W_x^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}x_k^\top=\delta_{t,k}x_k^\top$。因此$\dfrac{\partial\ell_t}{\partial W_x}=\sum\limits_{k=1}^t\delta_{t,k}x_k^\top$。

最后计算$\dfrac{\partial\ell_t}{\partial b}$。同理，有$\dfrac{\partial\ell_t}{\partial b^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}\dfrac{\partial z_k}{\partial b^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}=\delta_{t,k}$。因此$\dfrac{\partial\ell_t}{\partial b}=\sum\limits_{k=1}^t\delta_{t,k}$。

综上所述

$$
\begin{aligned}
\dfrac{\partial J}{\partial W_y}&=\sum\limits_{t<T}r_th_t^\top\\
\dfrac{\partial J}{\partial W_h}&=\sum\limits_{t<T}\sum\limits_{k\in[t]}\delta_{t,k}h_{k-1}^\top\\
\dfrac{\partial J}{\partial W_x}&=\sum\limits_{t<T}\sum\limits_{k\in[t]}\delta_{t,k}x_k^\top\\
\dfrac{\partial J}{\partial b}&=\sum\limits_{t<T}\sum\limits_{k\in[t]}\delta_{t,k}
\end{aligned}
$$

其中，$\delta_{t,1},\cdots,\delta_{t,t}$只需计算一次。

## Long-Range Dependencies

## Long Short-Term Memory

## Gated Recurrent Unit

## Bidirectional RNN

[TODO]

## Reference

[1] Goodfellow, I., Bengio, Y., & Courville, A. (2016). Deep Learning. Chapter 10: Sequence Modeling: Recurrent and Recursive Nets
[2] Andrew Ng - Deep Learning Specialization, Course 5: Sequence Models
[3] Zhang, A., Lipton, Z. C., Li, M., & Smola, A. J. Dive into Deep Learning. Chapters: Recurrent Neural Networks; Modern Recurrent Neural Networks
[4] Stanford CS224n Lecture Notes - Language Models and Recurrent Neural Networks; Vanishing Gradients and Fancy RNNs
[5] Karpathy, A. (2015). The unreasonable effectiveness of recurrent neural networks. Blog post
[6] Karpathy, A., Johnson, J., & Fei-Fei, L. (2015). Visualizing and understanding recurrent networks. arXiv:1506.02078
[7] Linzen, T., Dupoux, E., & Goldberg, Y. (2016). Assessing the ability of LSTMs to learn syntax-sensitive dependencies. TACL
[8] Werbos, P. J. (1990). Backpropagation through time: What it does and how to do it. Proceedings of the IEEE
[9] Hochreiter, S. (1991). Untersuchungen zu dynamischen neuronalen Netzen. Diploma thesis, TU München
[10] Bengio, Y., Simard, P., & Frasconi, P. (1994). Learning long-term dependencies with gradient descent is difficult. IEEE Transactions on Neural Networks
[11] Pascanu, R., Mikolov, T., & Bengio, Y. (2013). On the difficulty of training recurrent neural networks. ICML
[12] Hochreiter, S., & Schmidhuber, J. (1997). Long short-term memory. Neural Computation
[13] Gers, F. A., Schmidhuber, J., & Cummins, F. (2000). Learning to forget: Continual prediction with LSTM. Neural Computation
[14] Jozefowicz, R., Zaremba, W., & Sutskever, I. (2015). An empirical exploration of recurrent network architectures. ICML
[15] Cho, K., van Merriënboer, B., Gulcehre, C., Bahdanau, D., Bougares, F., Schwenk, H., & Bengio, Y. (2014). Learning phrase representations using RNN encoder-decoder for statistical machine translation. EMNLP
[16] Chung, J., Gulcehre, C., Cho, K., & Bengio, Y. (2014). Empirical evaluation of gated recurrent neural networks on sequence modeling. arXiv:1412.3555
[17] Schuster, M., & Paliwal, K. K. (1997). Bidirectional recurrent neural networks. IEEE Transactions on Signal Processing
[18] Srivastava, R. K., Greff, K., & Schmidhuber, J. (2015). Highway networks; Training very deep networks. NeurIPS